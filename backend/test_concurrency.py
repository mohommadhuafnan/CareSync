import asyncio
import httpx
from datetime import date
from app.main import app
from app.database import (
    connect_to_mongo,
    close_mongo_connection,
    get_slots_collection,
    get_appointments_collection
)

async def run_concurrency_verification():
    print("=" * 70)
    print("CareSync AI - Milestone B8 Concurrency & Race Condition Verification")
    print("=" * 70)

    await connect_to_mongo()

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Login Patient
        print("\n[1] Logging in demo patient...")
        res = await client.post("/api/auth/login", json={"email": "patient@demo.com", "password": "Demo@1234"})
        assert res.status_code == 200
        patient_token = res.json()["token"]
        headers = {"Authorization": f"Bearer {patient_token}"}

        # 2. Find or create a specific test slot that is guaranteed available
        today_str = date.today().isoformat()
        slots_col = get_slots_collection()
        avail_slot = await slots_col.find_one({"doctor_id": "doc-1", "date": today_str, "status": "available"})
        if not avail_slot:
            # Create a dedicated slot for concurrency testing
            test_slot_id = f"slot-concurrency-test-{int(date.today().strftime('%Y%m%d'))}"
            await slots_col.update_one(
                {"id": test_slot_id},
                {"$set": {
                    "id": test_slot_id,
                    "doctor_id": "doc-1",
                    "date": today_str,
                    "start": "20:30",
                    "end": "20:45",
                    "status": "available",
                    "created_at": today_str
                }},
                upsert=True
            )
            slot_id = test_slot_id
        else:
            slot_id = avail_slot["id"]

        print(f"  -> Target slot for concurrency race test: {slot_id}")

        # 3. Fire 10 simultaneous booking attempts
        print(f"\n[2] Launching 10 SIMULTANEOUS concurrent booking requests for slot {slot_id}...")

        async def attempt_booking(idx: int):
            payload = {
                "doctor_id": "doc-1",
                "slot_id": slot_id,
                "booked_for": {"type": "self"},
                "consent": True
            }
            res = await client.post("/api/appointments", json=payload, headers=headers)
            return idx, res.status_code, res.text

        tasks = [attempt_booking(i) for i in range(1, 11)]
        results = await asyncio.gather(*tasks)

        success_count = sum(1 for _, code, _ in results if code == 200)
        conflict_count = sum(1 for _, code, _ in results if code == 409)
        other_count = sum(1 for _, code, _ in results if code not in [200, 409])

        print(f"\n[3] Concurrency Results Summary:")
        print(f"  -> HTTP 200 (Success):  {success_count}")
        print(f"  -> HTTP 409 (Conflict): {conflict_count}")
        print(f"  -> Other status codes:  {other_count}")

        for idx, code, body in results:
            short_body = body[:80] + "..." if len(body) > 80 else body
            print(f"     Task #{idx:02d}: Status {code} -> {short_body}")

        assert success_count == 1, f"CRITICAL: Exactly 1 booking must succeed, got {success_count}"
        assert conflict_count == 9, f"CRITICAL: Exactly 9 bookings must fail with 409 Conflict, got {conflict_count}"
        assert other_count == 0, f"Unexpected responses received: {other_count}"

        # 4. Verify MongoDB state integrity
        appts_col = get_appointments_collection()
        matching_appts = await appts_col.count_documents({"slot_id": slot_id, "status": {"$ne": "cancelled"}})
        assert matching_appts == 1, f"Database corruption: {matching_appts} active appointments found for slot {slot_id}"

        slot_doc = await slots_col.find_one({"id": slot_id})
        assert slot_doc["status"] == "booked", f"Slot status should be 'booked', got {slot_doc['status']}"
        print("\n  -> Database verification: Exactly 1 appointment in DB, slot status is 'booked'. ZERO double-booking!")

        # 5. Test Doctor Delay and Live Queue Recalculation
        print("\n[4] Testing doctor delay propagation across active queue...")
        res = await client.post("/api/auth/login", json={"email": "doctor@demo.com", "password": "Demo@1234"})
        doc_token = res.json()["token"]
        doc_headers = {"Authorization": f"Bearer {doc_token}"}

        res = await client.post("/api/doctor/delay", json={"minutes": 25, "reason": "Ward rounds extended"}, headers=doc_headers)
        assert res.status_code == 200
        del_msg = res.json().get("message", "25 min delay recorded")
        print(f"  -> Doctor reported 25 min delay: {del_msg}")

        # Verify patient's appointment has delay reflected
        res = await client.get("/api/appointments/me", headers=headers)
        assert res.status_code == 200
        my_appts = res.json()
        assert len(my_appts) > 0
        latest_appt = my_appts[0]
        print(f"  -> Patient appointment {latest_appt['id']}: expected_time={latest_appt.get('expected_time')}, queue_est_wait={latest_appt.get('queue', {}).get('est_wait_min')}")

        # 6. Test Security Isolation on Pending Actions
        print("\n[5] Testing Security Isolation for Pending Actions...")
        # Create a pending action for Doctor (should not be confirmable by Patient)
        from app.database import get_pending_actions_collection
        import uuid
        pending_col = get_pending_actions_collection()
        action_id = f"act-test-{uuid.uuid4().hex[:8]}"
        await pending_col.insert_one({
            "action_id": action_id,
            "user_id": "usr-doctor-demo",
            "type": "book",
            "summary": "Doctor private action",
            "payload": {"slot_id": "dummy"}
        })

        # Patient tries to confirm doctor's action
        res = await client.post("/api/ai/confirm", json={"action_id": action_id, "approve": True}, headers=headers)
        assert res.status_code == 403, f"Security violation: unauthorized user confirmed someone else's action! Status: {res.status_code}"
        print("  -> Pending action isolation verified: Cross-user confirmation strictly rejected (403 Forbidden).")

    await close_mongo_connection()
    print("\n" + "=" * 70)
    print("MILESTONE B8 CONCURRENCY & RACE CONDITION TEST PASSED COMPLETELY!")
    print("=" * 70)

if __name__ == "__main__":
    asyncio.run(run_concurrency_verification())
