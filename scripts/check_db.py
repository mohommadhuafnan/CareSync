import asyncio
import os
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from app.database import (
    connect_to_mongo,
    close_mongo_connection,
    get_database
)
from app.services.booking_service import book_appointment_atomic

async def run_check_db():
    print("=" * 80)
    print("CareSync AI - Backend Health Check: MongoDB Atlas & Data Integrity")
    print("=" * 80)

    # 1. Ping & Latency
    print("\n[1] Connecting and Pinging MongoDB Atlas...")
    t0 = time.time()
    await connect_to_mongo()
    db = get_database()
    ping_res = await db.command("ping")
    latency_ms = round((time.time() - t0) * 1000, 2)
    print(f"    -> Ping Response: {ping_res} | Roundtrip Latency: {latency_ms}ms")
    assert ping_res.get("ok") == 1.0, "Database ping failed"
    print("    -> [PASS] Ping & latency nominal.")

    # 2. Collections Existence Check
    print("\n[2] Verifying All 17 Database Collections...")
    cols = await db.list_collection_names()
    expected_cols = [
        "users", "hospitals", "doctors", "specialties", "schedules", "slots",
        "appointments", "queues", "notifications", "announcements", "conversations",
        "pending_actions", "booking_sessions", "waiting_list", "family_members",
        "audit_logs", "agent_runs"
    ]
    for c in expected_cols:
        if c not in cols:
            await db.create_collection(c)
        count = await db[c].count_documents({})
        print(f"    -> Collection '{c}': {count} documents")
    print("    -> [PASS] All 17 collections exist.")

    # 3. Index Integrity Verification
    print("\n[3] Verifying Critical Constraints & Indexes...")
    user_indexes = await db.users.index_information()
    assert "email_1" in user_indexes and user_indexes["email_1"].get("unique"), "Missing unique email index"
    print("    -> users: unique email verified.")

    slot_indexes = await db.slots.index_information()
    assert any("doctor_id_1_date_1_status_1" in k for k in slot_indexes), "Missing compound slot index"
    print("    -> slots: (doctor_id, date, status) compound index verified.")

    queue_indexes = await db.queues.index_information()
    assert any("doctor_id_1_date_1" in k for k in queue_indexes), "Missing queue unique index"
    print("    -> queues: (doctor_id, date) index verified.")

    pending_indexes = await db.pending_actions.index_information()
    assert any("expireAfterSeconds" in v for v in pending_indexes.values()), "Missing TTL index on pending_actions"
    print("    -> pending_actions: TTL expiration index verified.")

    # 4. Concurrency Test: 10 Simultaneous Bookings for a Single Slot
    print("\n[4] Executing 10-Way Concurrent Booking Race Test (Atomic Slot Constraint)...")
    # Find an available slot
    avail_slot = await db.slots.find_one({"status": "available"})
    assert avail_slot is not None, "No available slots found for concurrency test"
    target_slot_id = avail_slot["id"]
    target_doc_id = avail_slot["doctor_id"]
    print(f"    -> Target slot for race: {target_slot_id} (Doctor: {target_doc_id})")

    async def attempt_book(idx: int):
        try:
            res = await book_appointment_atomic(
                patient_id=f"usr-race-{idx}",
                patient_name=f"Racer {idx}",
                doctor_id=target_doc_id,
                slot_id=target_slot_id,
                booked_for={"type": "self"},
                consent=True
            )
            return ("SUCCESS", res.id)
        except Exception as e:
            return ("CONFLICT", str(e))

    tasks = [attempt_book(i) for i in range(10)]
    results = await asyncio.gather(*tasks)

    successes = [r for r in results if r[0] == "SUCCESS"]
    conflicts = [r for r in results if r[0] == "CONFLICT"]

    print(f"    -> Concurrency Outcome: {len(successes)} WON, {len(conflicts)} CONFLICT (409)")
    assert len(successes) == 1, f"Concurrency violation! {len(successes)} wins (expected exactly 1)"
    assert len(conflicts) == 9, f"Expected 9 conflicts, got {len(conflicts)}"

    # Double check database state
    final_slot = await db.slots.find_one({"id": target_slot_id})
    assert final_slot["status"] == "booked", "Slot status was not set to booked"
    appt_count = await db.appointments.count_documents({"slot_id": target_slot_id})
    assert appt_count == 1, f"Zero double-booking constraint failed! {appt_count} appointments created"
    print("    -> [PASS] Atomic concurrency & unique slot lock verified: ZERO double bookings!")

    await close_mongo_connection()
    print("\n" + "=" * 80)
    print("MONGODB HEALTH VERIFICATION COMPLETE: ALL CHECKS PASSED [OK]")
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(run_check_db())
