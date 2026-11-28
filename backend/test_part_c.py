import asyncio
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import pytest

from app.main import app
from app.database import (
    connect_to_mongo,
    close_mongo_connection,
    get_users_collection,
    get_appointments_collection,
    get_doctors_collection,
    get_slots_collection,
    get_email_logs_collection,
)
from app.security import create_access_token
from app.services.qr_service import (
    generate_signed_qr_code,
    verify_signed_qr_code,
    generate_qr_image_bytes,
)
from app.services.email_service import (
    render_confirmation_email_html,
    render_reschedule_email_html,
    render_cancellation_email_html,
    send_appointment_email_async,
)
from app.services.booking_service import (
    book_appointment_atomic,
    cancel_appointment,
    reschedule_appointment,
)

async def run_part_c_tests():
    print("=" * 60)
    print("CareSync AI - Part C Verification Test Suite")
    print("=" * 60)

    await connect_to_mongo()
    users_col = get_users_collection()
    appts_col = get_appointments_collection()
    doctors_col = get_doctors_collection()
    slots_col = get_slots_collection()
    email_logs_col = get_email_logs_collection()

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # -------------------------------------------------------------
        # 1. Test QR Signing, Expiry & Tamper Resistance
        # -------------------------------------------------------------
        print("\n[1] Testing QR Signing, Verification & Tamper Detection...")
        test_appt_id = f"appt-test-{uuid.uuid4().hex[:6]}"
        test_ref = "CS-20261128-0007"
        today_str = "2026-11-28"

        valid_code = generate_signed_qr_code(test_appt_id, test_ref, today_str)
        assert "." in valid_code
        is_valid, payload, err = verify_signed_qr_code(valid_code)
        assert is_valid is True
        assert payload["appt_id"] == test_appt_id
        assert payload["ref"] == test_ref
        print("  -> Valid QR code verified successfully.")

        # Tampered code
        tampered_code = valid_code[:-4] + "abcd"
        is_valid, _, err = verify_signed_qr_code(tampered_code)
        assert is_valid is False
        assert "tampered" in err.lower() or "invalid" in err.lower()
        print(f"  -> Tampered code rejected: '{err}'")

        # Expired code (expired yesterday)
        expired_code = generate_signed_qr_code(test_appt_id, test_ref, "2020-01-01")
        is_valid, _, err = verify_signed_qr_code(expired_code)
        assert is_valid is False
        assert "expired" in err.lower()
        print(f"  -> Expired code rejected: '{err}'")

        # -------------------------------------------------------------
        # 2. Test QR Image Generation
        # -------------------------------------------------------------
        print("\n[2] Testing QR PNG Bytes Generation...")
        qr_bytes = generate_qr_image_bytes(f"http://localhost:5173/verify?code={valid_code}")
        assert len(qr_bytes) > 200
        assert qr_bytes.startswith(b"\x89PNG\r\n\x1a\n")
        print(f"  -> Valid PNG image generated ({len(qr_bytes)} bytes).")

        # -------------------------------------------------------------
        # 3. Test Email Template Rendering (Strict DB Details)
        # -------------------------------------------------------------
        print("\n[3] Testing Responsive Email Rendering...")
        sample_doctor = await doctors_col.find_one()
        assert sample_doctor is not None

        html_conf, text_conf = render_confirmation_email_html(
            appt={"booking_ref": test_ref, "token_no": 7, "patient_name": "Kamal Perera", "date": today_str, "start": "09:30", "fee": 4500.0},
            doctor=sample_doctor,
            hospital={"name": "Medora Central Hospital", "city": "Colombo"}
        )
        assert test_ref in html_conf
        assert "#7" in html_conf
        assert sample_doctor["name"] in html_conf
        assert "cid:qrcode_image" in html_conf
        assert "15 minutes before" in html_conf
        print("  -> Confirmation email rendered with valid CID, doctor details, and booking_ref.")

        # Reschedule & Cancel rendering
        html_resched, _ = render_reschedule_email_html(
            appt={"booking_ref": test_ref, "token_no": 8, "patient_name": "Kamal Perera", "date": "2026-11-29", "start": "11:00"},
            doctor=sample_doctor,
            hospital={"name": "Medora Central Hospital"}
        )
        assert "Rescheduled" in html_resched

        html_cancel, text_cancel = render_cancellation_email_html(
            appt={"booking_ref": test_ref, "patient_name": "Kamal Perera", "date": today_str, "start": "09:30"},
            doctor=sample_doctor,
            hospital={"name": "Medora Central Hospital"}
        )
        assert "cancelled" in html_cancel.lower()
        print("  -> Reschedule and cancellation emails rendered successfully.")

        # -------------------------------------------------------------
        # 4. Test Atomic Booking with Booking Ref & Non-Blocking Email
        # -------------------------------------------------------------
        print("\n[4] Testing Atomic Booking with booking_ref & email dispatch...")
        patient_email = f"patient_c_{uuid.uuid4().hex[:6]}@example.com"
        patient_id = f"usr-{uuid.uuid4().hex[:8]}"
        await users_col.insert_one({
            "id": patient_id,
            "name": "Nimal Perera",
            "email": patient_email,
            "role": "patient",
            "disabled": False
        })

        # Find or create an available slot
        slot_date = "2026-12-05"
        slot_id = f"slot-test-{uuid.uuid4().hex[:6]}"
        await slots_col.insert_one({
            "id": slot_id,
            "doctor_id": sample_doctor["id"],
            "date": slot_date,
            "start": "14:00",
            "end": "14:15",
            "status": "available"
        })

        appt_obj = await book_appointment_atomic(
            patient_id=patient_id,
            patient_name="Nimal Perera",
            doctor_id=sample_doctor["id"],
            slot_id=slot_id
        )
        await send_appointment_email_async(appt_obj.id, "confirmation", patient_email)
        print(f"  -> Booked Appointment ID: {appt_obj.id}")
        print(f"  -> Generated booking_ref: {appt_obj.booking_ref}")
        print(f"  -> Queue Token: #{appt_obj.token_no}")
        assert appt_obj.booking_ref.startswith("CS-")
        assert appt_obj.email_status in ["pending", "sent"]

        # Wait for background email task to complete and insert into Atlas
        email_log = None
        for _ in range(10):
            await asyncio.sleep(0.5)
            email_log = await email_logs_col.find_one({"appointment_id": appt_obj.id})
            if email_log:
                break

        assert email_log is not None
        print(f"  -> Email log created in MongoDB: status={email_log['status']}, to={email_log['to']}")

        # -------------------------------------------------------------
        # 5. Test Public Verification Endpoint GET /appointments/verify?code=
        # -------------------------------------------------------------
        print("\n[5] Testing Public GET /api/appointments/verify?code=...")
        code_for_new_appt = generate_signed_qr_code(appt_obj.id, appt_obj.booking_ref, slot_date)
        res_v = await client.get(f"/api/appointments/verify?code={code_for_new_appt}")
        print(f"  -> Status: {res_v.status_code}, Body: {res_v.json()}")
        assert res_v.status_code == 200
        v_data = res_v.json()
        assert v_data["valid"] is True
        assert v_data["booking_ref"] == appt_obj.booking_ref
        assert v_data["token_no"] == appt_obj.token_no
        assert v_data["patient_name"] == "Nimal" # Privacy: only first name!
        assert v_data["doctor"] == sample_doctor["name"]

        # Tampered verification request
        res_tamper = await client.get(f"/api/appointments/verify?code={code_for_new_appt}TAMPER")
        assert res_tamper.status_code == 200
        assert res_tamper.json()["valid"] is False

        # -------------------------------------------------------------
        # 6. Test GET /appointments/{id}/qr (Authenticated)
        # -------------------------------------------------------------
        print("\n[6] Testing GET /api/appointments/{id}/qr (QR Image PNG)...")
        patient_token = create_access_token({"sub": patient_id, "email": patient_email, "role": "patient", "name": "Nimal Perera"})
        res_qr = await client.get(f"/api/appointments/{appt_obj.id}/qr", headers={"Authorization": f"Bearer {patient_token}"})
        assert res_qr.status_code == 200
        assert res_qr.headers["content-type"] == "image/png"
        assert res_qr.content.startswith(b"\x89PNG")
        print("  -> Authenticated QR image endpoint returned valid PNG.")

        # Unauthorized user (different patient in DB)
        other_user_id = f"usr-other-{uuid.uuid4().hex[:6]}"
        await users_col.insert_one({"id": other_user_id, "name": "Other Patient", "email": f"{other_user_id}@example.com", "role": "patient", "disabled": False})
        other_token = create_access_token({"sub": other_user_id, "email": f"{other_user_id}@example.com", "role": "patient", "name": "Other"})
        res_unauth = await client.get(f"/api/appointments/{appt_obj.id}/qr", headers={"Authorization": f"Bearer {other_token}"})
        assert res_unauth.status_code == 403
        print("  -> Unauthorized patient blocked from accessing other's QR (403 Forbidden).")

        # -------------------------------------------------------------
        # 7. Test PATCH /appointments/{id}/check-in (Doctor/Hospital Admin)
        # -------------------------------------------------------------
        print("\n[7] Testing PATCH /api/appointments/{id}/check-in...")
        doctor_user = await users_col.find_one({"role": "doctor"})
        if not doctor_user:
            doc_user_id = f"usr-doc-{uuid.uuid4().hex[:6]}"
            doctor_user = {
                "id": doc_user_id,
                "name": sample_doctor["name"],
                "email": "doctor@demo.com",
                "role": "doctor",
                "doctor_id": sample_doctor["id"],
                "hospital_id": sample_doctor.get("hospital_id", "hosp-1"),
                "disabled": False
            }
            await users_col.insert_one(doctor_user)

        doctor_token = create_access_token({
            "sub": doctor_user["id"],
            "email": doctor_user["email"],
            "role": "doctor",
            "name": doctor_user["name"],
            "hospital_id": doctor_user.get("hospital_id", "hosp-1"),
            "doctor_id": doctor_user.get("doctor_id", sample_doctor["id"])
        })

        res_checkin = await client.patch(
            f"/api/appointments/{appt_obj.id}/check-in",
            json={"code": code_for_new_appt},
            headers={"Authorization": f"Bearer {doctor_token}"}
        )
        print(f"  -> Check-in Status: {res_checkin.status_code}, Body: {res_checkin.json()}")
        assert res_checkin.status_code == 200
        assert res_checkin.json()["status"] == "checked_in"

        # Verify DB updated
        updated_db = await appts_col.find_one({"id": appt_obj.id})
        assert updated_db["status"] == "checked_in"
        print("  -> Appointment status updated in DB to 'checked_in'.")

        # -------------------------------------------------------------
        # 8. Test POST /appointments/{id}/resend-email
        # -------------------------------------------------------------
        print("\n[8] Testing POST /api/appointments/{id}/resend-email...")
        res_resend = await client.post(
            f"/api/appointments/{appt_obj.id}/resend-email",
            headers={"Authorization": f"Bearer {patient_token}"}
        )
        print(f"  -> Resend Status: {res_resend.status_code}, Body: {res_resend.json()}")
        assert res_resend.status_code == 200
        assert res_resend.json()["sent"] is True

        # Clean up test records
        await users_col.delete_many({"id": {"$in": [patient_id, other_user_id]}})
        await slots_col.delete_one({"id": slot_id})
        await appts_col.delete_one({"id": appt_obj.id})
        await email_logs_col.delete_many({"appointment_id": appt_obj.id})
        print("\n[9] Cleaned up temporary test documents.")

        print("=" * 60)
        print("ALL PART C TESTS COMPLETED SUCCESSFULLY!")
        print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_part_c_tests())
