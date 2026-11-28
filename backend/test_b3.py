import asyncio
import httpx
from datetime import date
from fastapi.testclient import TestClient
from app.main import app
from app.database import connect_to_mongo, close_mongo_connection, get_slots_collection

async def run_b3_verification():
    print("=" * 60)
    print("CareSync AI - Milestone B3 Verification")
    print("=" * 60)
    
    await connect_to_mongo()
    
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Login Patient
        print("\n[1] Logging in demo patient (patient@demo.com)...")
        res = await client.post("/api/auth/login", json={"email": "patient@demo.com", "password": "Demo@1234"})
        assert res.status_code == 200
        auth_data = res.json()
        token = auth_data["token"]
        headers = {"Authorization": f"Bearer {token}"}
        print(f"  -> Logged in: {auth_data['user']['name']} ({auth_data['user']['role']})")
        
        # 2. Quotation
        print("\n[2] Testing POST /api/quotations for Dr. Anura Bandara (doc-1)...")
        res = await client.post("/api/quotations", json={"doctor_id": "doc-1"}, headers=headers)
        assert res.status_code == 200
        quote = res.json()
        print(f"  -> Total known: {quote['total_known']} {quote['currency']}")
        for it in quote["items"]:
            print(f"     - {it['label']}: {it['amount'] if it['amount'] is not None else 'null'} ({it['note']})")
        assert quote["total_known"] == 4750.0 # 3500 doc + 1000 hosp + 250 booking
        assert quote["currency"] == "LKR"
        assert len(quote["items"]) == 4

        # 3. Find an available slot
        print("\n[3] Finding an available slot for doc-1...")
        today_str = date.today().isoformat()
        res = await client.get("/api/doctors/doc-1/slots", params={"date": today_str})
        assert res.status_code == 200
        slots = res.json()
        avail_slot = next((s for s in slots if s["status"] == "available"), None)
        if not avail_slot:
            from datetime import timedelta
            tomo_str = (date.today() + timedelta(days=1)).isoformat()
            res = await client.get("/api/doctors/doc-1/slots", params={"date": tomo_str})
            slots = res.json()
            avail_slot = next((s for s in slots if s["status"] == "available"), None)
        if not avail_slot:
            # Generate a fresh available test slot for doc-1
            slots_col = get_slots_collection()
            test_slot_id = f"slot-doc-1-test-{date.today().isoformat()}-99"
            await slots_col.delete_one({"id": test_slot_id})
            await slots_col.insert_one({
                "id": test_slot_id,
                "doctor_id": "doc-1",
                "date": today_str,
                "start": "19:00",
                "end": "19:30",
                "status": "available"
            })
            avail_slot = {"id": test_slot_id, "start": "19:00", "end": "19:30", "status": "available"}
        assert avail_slot is not None, "Expected at least 1 available slot for doc-1"
        slot_id = avail_slot["id"]
        print(f"  -> Found available slot: {slot_id} ({avail_slot['start']} - {avail_slot['end']})")

        # 4. Atomic Booking
        print(f"\n[4] Testing POST /api/appointments for slot {slot_id}...")
        res = await client.post("/api/appointments", json={
            "doctor_id": "doc-1",
            "slot_id": slot_id,
            "booked_for": {"type": "self"},
            "consent": True
        }, headers=headers)
        assert res.status_code == 200
        appt = res.json()
        appt_id = appt["id"]
        token_no = appt["token_no"]
        print(f"  -> Booked Appointment ID: {appt_id}")
        print(f"     - Doctor: {appt['doctor']['name']}")
        print(f"     - Hospital: {appt['hospital']['name']}")
        print(f"     - Token No: #{token_no}")
        print(f"     - Queue Position: {appt['queue']['position']}, Est Wait: {appt['queue']['est_wait_min']} min")
        assert appt["token_no"] >= 1
        assert appt["status"] == "waiting"

        # 5. Duplicate Booking Conflict Test
        print(f"\n[5] Testing Double Booking Protection on same slot ({slot_id})...")
        res = await client.post("/api/appointments", json={
            "doctor_id": "doc-1",
            "slot_id": slot_id,
            "booked_for": {"type": "self"},
            "consent": True
        }, headers=headers)
        print(f"  -> Status: {res.status_code} (Expected 409 Conflict)")
        assert res.status_code == 409
        assert "no longer available" in res.json()["detail"].lower()

        # 6. Get My Appointments
        scope_to_test = "today" if appt.get("date") == date.today().isoformat() else "upcoming"
        print(f"\n[6] Testing GET /api/appointments/me?scope={scope_to_test}...")
        res = await client.get("/api/appointments/me", params={"scope": scope_to_test}, headers=headers)
        assert res.status_code == 200
        my_appts = res.json()
        print(f"  -> Found {len(my_appts)} appointments ({scope_to_test}) for patient.")
        assert any(a["id"] == appt_id for a in my_appts)

        # 7. Real-time Queue Status
        print(f"\n[7] Testing GET /api/appointments/{appt_id}/queue...")
        res = await client.get(f"/api/appointments/{appt_id}/queue", headers=headers)
        assert res.status_code == 200
        q_stat = res.json()
        print(f"  -> Token: #{q_stat['token_no']}, Position: {q_stat['position']}, Est Wait: {q_stat['est_wait_min']} min, Status: {q_stat['status']}")
        assert q_stat["token_no"] == token_no

        # 8. Cancel Appointment
        print(f"\n[8] Testing PATCH /api/appointments/{appt_id}/cancel...")
        res = await client.patch(f"/api/appointments/{appt_id}/cancel", headers=headers)
        assert res.status_code == 200
        print(f"  -> Cancellation response: {res.json()}")

        # Verify slot is released back to available or held for waiting list
        slots_col = get_slots_collection()
        released_slot = await slots_col.find_one({"id": slot_id})
        assert released_slot["status"] in ["available", "held"], f"Expected slot status 'available' or 'held', got {released_slot['status']}"
        print(f"  -> Verified slot status is '{released_slot['status']}' (available or offered to waiting list patient).")

        # 9. Notifications Me
        print("\n[9] Testing GET /api/notifications/me...")
        res = await client.get("/api/notifications/me", headers=headers)
        assert res.status_code == 200
        notifs = res.json()
        print(f"  -> Found {len(notifs)} notifications:")
        for n in notifs[:3]:
            print(f"     - [{n['type']}] {n['title']}: {n['message']}")
        assert len(notifs) >= 1

        # 10. Mark Notification as Read
        first_notif_id = notifs[0]["id"]
        print(f"\n[10] Testing PATCH /api/notifications/{first_notif_id}/read...")
        res = await client.patch(f"/api/notifications/{first_notif_id}/read", headers=headers)
        assert res.status_code == 200
        print("  -> Notification marked as read successfully.")

    # 11. WebSocket Connection Test
    print("\n[11] Testing WebSocket connection with JWT token...")
    with TestClient(app) as test_client:
        with test_client.websocket_connect(f"/ws?token={token}") as ws:
            ws.send_text('{"type": "ping"}')
            msg = ws.receive_text()
            print(f"  -> WS received response: {msg}")
            assert "ack" in msg

    await close_mongo_connection()
    print("\n" + "=" * 60)
    print("MILESTONE B3 VERIFICATION COMPLETED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_b3_verification())
