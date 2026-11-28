import asyncio
import httpx
from datetime import date, timedelta
from app.main import app
from app.database import (
    connect_to_mongo,
    close_mongo_connection,
    get_booking_sessions_collection,
    get_appointments_collection,
    get_pending_actions_collection
)

async def run_conversational_booking_tests():
    print("=" * 70)
    print("CareSync AI - Conversational Booking Multi-Agent Test Suite")
    print("=" * 70)
    
    await connect_to_mongo()
    
    # Clean up any leftover test sessions
    sessions_col = get_booking_sessions_collection()
    await sessions_col.delete_many({"conversation_id": {"$regex": "^test-"}})
    
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Step 0: Login demo accounts
        print("\n[0] Logging in demo accounts...")
        res_patient = await client.post("/api/auth/login", json={"email": "patient@demo.com", "password": "Demo@1234"})
        patient_token = res_patient.json()["token"]
        patient_headers = {"Authorization": f"Bearer {patient_token}"}
        
        res_doctor = await client.post("/api/auth/login", json={"email": "doctor@demo.com", "password": "Demo@1234"})
        doctor_token = res_doctor.json()["token"]
        doctor_headers = {"Authorization": f"Bearer {doctor_token}"}

        res_patient2 = await client.post("/api/auth/login", json={"email": "nimal@example.com", "password": "Demo@1234"})
        patient2_token = res_patient2.json()["token"]
        patient2_headers = {"Authorization": f"Bearer {patient2_token}"}
        
        print("  -> Patient Kamal Perera and Doctor logged in.")

        # Test 1: Role Guard - Staff cannot access AI Chat
        print("\n[1] Testing Role Guard (Doctor blocked from /api/ai/chat)...")
        res = await client.post("/api/ai/chat", json={"message": "Hello"}, headers=doctor_headers)
        print(f"  -> Status: {res.status_code} (Expected 403 Forbidden)")
        assert res.status_code == 403

        # Test 2: Emergency Detection Priority
        print("\n[2] Testing Emergency Detection Priority...")
        res = await client.post("/api/ai/chat", json={
            "message": "I'm having sudden severe chest pain and cannot breathe"
        }, headers=patient_headers)
        assert res.status_code == 200
        data = res.json()
        print(f"  -> Reply: {data['reply'][:90]}...")
        assert "1990" in data["reply"]
        assert "Call 1990" in data["quick_replies"]
        print("  -> Emergency trigger validated successfully.")

        # Test 3: Step-by-Step Guided Conversation
        print("\n[3] Testing Step-by-Step Guided Conversation Flow...")
        import uuid
        conv_id = f"test-guided-{uuid.uuid4().hex[:8]}"
        
        # Turn 1: "I need to see a doctor"
        res = await client.post("/api/ai/chat", json={
            "message": "I need to see a doctor",
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res.status_code == 200
        d1 = res.json()
        print(f"  Turn 1 Reply: {d1['reply']}")
        assert d1["booking_session"]["stage"] == "collecting"
        assert "specialty" in d1["booking_session"]["missing"]

        # Turn 2: "Cardiology"
        res = await client.post("/api/ai/chat", json={
            "message": "Cardiology",
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res.status_code == 200
        d2 = res.json()
        print(f"  Turn 2 Reply: {d2['reply']}")
        assert d2["booking_session"]["collected"]["specialty"] == "Cardiology"
        assert "date" in d2["booking_session"]["missing"]

        # Turn 3: "Tomorrow"
        tomo_str = (date.today() + timedelta(days=1)).isoformat()
        res = await client.post("/api/ai/chat", json={
            "message": "Tomorrow",
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res.status_code == 200
        d3 = res.json()
        print(f"  Turn 3 Reply: {d3['reply']}")
        assert d3["booking_session"]["collected"]["date"] == tomo_str

        # Turn 4: "Morning"
        res = await client.post("/api/ai/chat", json={
            "message": "Morning",
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res.status_code == 200
        d4 = res.json()
        print(f"  Turn 4 Reply: {d4['reply']}")
        assert d4["booking_session"]["stage"] == "options"
        assert len(d4["cards"]) >= 1
        assert any(c["type"] == "doctor" for c in d4["cards"])

        # Turn 5: Pick Doctor "Dr. Anura Bandara"
        res = await client.post("/api/ai/chat", json={
            "message": "Dr. Anura Bandara",
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res.status_code == 200
        d5 = res.json()
        print(f"  Turn 5 Reply: {d5['reply']}")
        assert d5["booking_session"]["collected"]["doctor_id"] == "doc-1"
        assert any(c["type"] == "slot" for c in d5["cards"])

        # Turn 6: Pick the first available slot returned in cards
        chosen_time = d5["cards"][0]["data"]["start"]
        print(f"  Turn 6: Selecting available slot time '{chosen_time}'...")
        res = await client.post("/api/ai/chat", json={
            "message": chosen_time,
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res.status_code == 200
        d6 = res.json()
        print(f"  Turn 6 Reply: {d6['reply']}")
        assert d6["booking_session"]["stage"] == "quote"
        assert any(c["type"] == "quote" for c in d6["cards"])

        # Turn 7: Acknowledge Quote
        res = await client.post("/api/ai/chat", json={
            "message": "Yes, I accept the quote",
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res.status_code == 200
        d7 = res.json()
        print(f"  Turn 7 Reply: {d7['reply']}")
        assert d7["booking_session"]["stage"] == "awaiting_confirmation"
        assert d7["pending_action"] is not None
        action_id = d7["pending_action"]["action_id"]
        print(f"  -> Generated Pending Action: {action_id}")

        # Test 4: Security - Different User cannot confirm action
        print("\n[4] Testing Pending Action Isolation (User B cannot confirm User A's action)...")
        res_evil = await client.post("/api/ai/confirm", json={
            "action_id": action_id,
            "approve": True
        }, headers=patient2_headers)
        print(f"  -> Status: {res_evil.status_code} (Expected 403 Forbidden)")
        assert res_evil.status_code == 403

        # Test 5: Confirm by Rightful Patient
        print("\n[5] Testing POST /api/ai/confirm by rightful patient...")
        res_confirm = await client.post("/api/ai/confirm", json={
            "action_id": action_id,
            "approve": True
        }, headers=patient_headers)
        assert res_confirm.status_code == 200
        conf_data = res_confirm.json()
        appt = conf_data["appointment"]
        print(f"  -> Successfully confirmed appointment {appt['id']} (Token #{appt['token_no']})")
        print(f"  -> Instructions received ({len(conf_data['instructions'])} items):")
        for inst in conf_data["instructions"][:3]:
            print(f"     * {inst}")
        assert len(conf_data["instructions"]) >= 4
        assert conf_data["booking_session"]["stage"] == "booked"
        assert conf_data["notification_id"] is not None

        # Test 6: One-shot message with full details
        print("\n[6] Testing One-Shot Message with full details...")
        conv_oneshot = f"test-oneshot-{uuid.uuid4().hex[:8]}"
        res = await client.post("/api/ai/chat", json={
            "message": f"I want to book Dr. Dilani Senanayake for {tomo_str} morning at 09:00",
            "conversation_id": conv_oneshot
        }, headers=patient_headers)
        assert res.status_code == 200
        d_os = res.json()
        print(f"  -> Stage reached: {d_os['booking_session']['stage']}")
        assert d_os["booking_session"]["collected"]["doctor_id"] == "doc-2"
        assert d_os["booking_session"]["stage"] in ["quote", "awaiting_confirmation"]

        # Test 7: Mid-flow date change invalidates slot
        print("\n[7] Testing Mid-Flow Date Change (invalidates slot)...")
        conv_change = f"test-change-{uuid.uuid4().hex[:8]}"
        # Set doctor and slot for tomorrow
        await client.post("/api/ai/chat", json={
            "message": f"Cardiology tomorrow morning Dr. Anura Bandara 09:00",
            "conversation_id": conv_change
        }, headers=patient_headers)
        # Now change date to day after tomorrow
        day2_str = (date.today() + timedelta(days=2)).isoformat()
        res_change = await client.post("/api/ai/chat", json={
            "message": f"Actually change the date to {day2_str}",
            "conversation_id": conv_change
        }, headers=patient_headers)
        assert res_change.status_code == 200
        d_ch = res_change.json()
        print(f"  -> Date updated to: {d_ch['booking_session']['collected']['date']}")
        print(f"  -> Slot ID successfully cleared to: {d_ch['booking_session']['collected']['slot_id']}")
        assert d_ch["booking_session"]["collected"]["date"] == day2_str
        assert d_ch["booking_session"]["collected"]["slot_id"] is None

        # Test 8: Sinhala language emergency & chat
        print("\n[8] Testing Sinhala language chat...")
        res_si = await client.post("/api/ai/chat", json={
            "message": "මගේ පපුවේ වේදනාවක් තියෙනවා",
            "language": "si"
        }, headers=patient_headers)
        assert res_si.status_code == 200
        print(f"  -> Sinhala response: {res_si.json()['reply'][:70]}...")
        assert "1990" in res_si.json()["reply"]

        # Test 9: Session Reset Endpoint
        print("\n[9] Testing POST /api/ai/session/reset...")
        res_reset = await client.post("/api/ai/session/reset", json={
            "conversation_id": conv_id
        }, headers=patient_headers)
        assert res_reset.status_code == 200
        print(f"  -> Session reset response: {res_reset.json()}")

    await close_mongo_connection()
    print("\n" + "=" * 70)
    print("ALL CONVERSATIONAL BOOKING & MULTI-AGENT TESTS PASSED SUCCESSFULLY!")
    print("=" * 70)

if __name__ == "__main__":
    asyncio.run(run_conversational_booking_tests())
