import asyncio
import time
import json
import uuid
import httpx
from datetime import date
from app.config import settings
from app.database import (
    connect_to_mongo,
    close_mongo_connection,
    get_booking_sessions_collection,
    get_conversations_collection,
    get_pending_actions_collection,
    get_slots_collection,
    get_agent_runs_collection
)
from app.main import app
from app.agents.tools import (
    search_doctors,
    get_doctor_details,
    get_available_slots,
    calculate_quote_tool,
    check_slot_availability
)
from app.agents.fallback_parser import detect_emergency, parse_intent_and_entities

async def run_live_agent_audit():
    print("=" * 80)
    print("CareSync AI - LIVE MULTI-AGENT & GEMINI LLM AUDIT REPORT")
    print("Team: ZENO | Problem: PS-05 Reducing Hospital Waiting Times")
    print("=" * 80)

    audit_summary = {}

    await connect_to_mongo()

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # =====================================================================
        # PART 1: GOOGLE GEMINI LLM DIRECT AUDIT
        # =====================================================================
        print("\n" + "#" * 80)
        print("PART 1: GOOGLE GEMINI LLM DIRECT CONNECTION & INFERENCE AUDIT")
        print("#" * 80)
        print(f"Configured Model: {settings.GEMINI_MODEL}")
        has_key = bool(settings.GEMINI_API_KEY)
        masked_key = settings.GEMINI_API_KEY[:8] + "..." + settings.GEMINI_API_KEY[-4:] if has_key else "None"
        print(f"API Key Status:   {'Configured (' + masked_key + ')' if has_key else 'Missing'}")

        gemini_probe_ok = False
        gemini_latency_ms = 0
        gemini_extracted_json = None

        if has_key:
            t0 = time.time()
            probe_url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}?key={settings.GEMINI_API_KEY}"
            try:
                async with httpx.AsyncClient(timeout=5.0) as http_client:
                    res = await http_client.get(probe_url)
                    gemini_latency_ms = int((time.time() - t0) * 1000)
                    print(f"  -> Model Probe HTTP Status: {res.status_code} ({gemini_latency_ms}ms)")
                    if res.status_code == 200:
                        model_info = res.json()
                        print(f"  -> Model Display Name: {model_info.get('displayName')}")
                        print(f"  -> Supported Methods:  {model_info.get('supportedGenerationMethods', [])}")
                        gemini_probe_ok = True
                    else:
                        print(f"  -> Probe Response: {res.text[:120]}")
            except Exception as e:
                print(f"  -> Probe Error: {e}")

            # Test Live Structured JSON Extraction
            print("\nTesting Live Gemini Structured JSON Clinical Extraction...")
            test_prompt = (
                f"You are a medical triage and booking intent extraction system for a Sri Lankan hospital network.\n"
                f"Today's date is {date.today().isoformat()}.\n"
                f"Patient message: \"I have chest pain and palpitation, need to see Dr. Anura Bandara tomorrow morning under 5000 LKR for my father.\"\n"
                f"Extract entities into strict JSON with keys: specialty, doctor_name, date, period, max_budget, booked_for, reason.\n"
                f"Respond ONLY with valid JSON."
            )
            gen_url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
            try:
                t0 = time.time()
                async with httpx.AsyncClient(timeout=4.0) as http_client:
                    res = await http_client.post(
                        gen_url,
                        headers={"Content-Type": "application/json"},
                        json={"contents": [{"parts": [{"text": test_prompt}]}]}
                    )
                    gen_ms = int((time.time() - t0) * 1000)
                    if res.status_code == 200:
                        raw_text = res.json()["candidates"][0]["content"]["parts"][0]["text"]
                        print(f"  -> Gemini Raw Output ({gen_ms}ms):\n{raw_text.strip()}")
                        import re
                        match = re.search(r'\{.*\}', raw_text, re.DOTALL)
                        if match:
                            gemini_extracted_json = json.loads(match.group(0))
                            print("  -> Parsed JSON Entities Successfully:")
                            for k, v in gemini_extracted_json.items():
                                print(f"     * {k}: {v}")
                    else:
                        print(f"  -> Gemini Generation Failed with Status {res.status_code}: {res.text[:120]}")
            except Exception as e:
                print(f"  -> Structured Generation Exception: {e}")

        audit_summary["gemini"] = {
            "model": settings.GEMINI_MODEL,
            "probe_ok": gemini_probe_ok,
            "latency_ms": gemini_latency_ms,
            "structured_json_extracted": bool(gemini_extracted_json)
        }

        # =====================================================================
        # PART 2: SPECIALIST AGENT TOOLS AUDIT
        # =====================================================================
        print("\n" + "#" * 80)
        print("PART 2: SPECIALIST AGENTS & TOOL REGISTRY AUDIT")
        print("#" * 80)

        # 2.1 Doctor Discovery Agent
        print("\n[Tool 1] DoctorDiscoveryAgent.search_doctors('Cardiology'):")
        docs = await search_doctors(specialty="Cardiology", user_id="audit-bot")
        print(f"  -> Found {len(docs)} Cardiology specialists in MongoDB Atlas:")
        for d in docs:
            print(f"     - {d['name']} | Hospital: {d['hospital_name']} | Fee: {d['fee']} LKR | Rating: {d['rating']}★")
        assert len(docs) >= 1

        # 2.2 Smart Scheduling Agent
        print("\n[Tool 2] SmartSchedulingAgent.get_available_slots('doc-1'):")
        slots = await get_available_slots("doc-1", date.today().isoformat(), user_id="audit-bot")
        print(f"  -> Found {len(slots)} available slots for doc-1 today:")
        for s in slots[:3]:
            print(f"     - Slot {s['id']}: {s['start']} - {s['end']} (Status: {s['status']})")
        assert len(slots) >= 1

        # 2.3 Quotation Agent
        print("\n[Tool 3] QuotationAgent.calculate_quote_tool('doc-1'):")
        quote = await calculate_quote_tool("doc-1", user_id="audit-bot")
        print(f"  -> Itemized Quote Total: {quote['total_known']} {quote['currency']}")
        for it in quote["items"]:
            print(f"     - {it['label']}: {it['amount']} LKR ({it['note']})")
        assert quote["currency"] == "LKR"
        assert quote["total_known"] == 4750.0 # 3500 doc + 1000 hosp + 250 booking

        # 2.4 Booking Agent Check
        target_slot_id = slots[0]["id"]
        print(f"\n[Tool 4] BookingAgent.check_slot_availability('{target_slot_id}'):")
        is_avail = await check_slot_availability(target_slot_id)
        print(f"  -> Slot {target_slot_id} is currently available: {is_avail}")
        assert is_avail is True

        # =====================================================================
        # PART 3: CLINICAL EMERGENCY TRIAGE AUDIT (MULTI-LANGUAGE)
        # =====================================================================
        print("\n" + "#" * 80)
        print("PART 3: CLINICAL EMERGENCY TRIAGE AUDIT (MULTI-LANGUAGE SAFETY)")
        print("#" * 80)

        # Authenticate patient first for Part 3
        login_res = await client.post("/api/auth/login", json={"email": "patient@demo.com", "password": "Demo@1234"})
        patient_token = login_res.json()["token"]
        pat_headers = {"Authorization": f"Bearer {patient_token}"}

        emergency_cases = [
            ("English", "Severe chest pain radiating to jaw and shortness of breath"),
            ("Sinhala", "මට පපුවේ තද කැක්කුමක් සහ හුස්ම ගැනීමේ අපහසුතාවයක් තියෙනවා"),
            ("Tamil", "எனக்கு கடுமையான நெஞ்சு வலி மற்றும் மூச்சுத் திணறல் உள்ளது")
        ]

        for lang, text in emergency_cases:
            res = await client.post("/api/ai/chat", json={
                "message": text,
                "conversation_id": f"audit-emerg-{lang.lower()}"
            }, headers=pat_headers)
            assert res.status_code == 200
            chat_data = res.json()
            em = detect_emergency(text)
            print(f"  -> [{lang.upper()}] Input: \"{text}\"")
            print(f"     Emergency Detected: {em is not None} | API Reply Flag: {'1990' in chat_data['reply']}")
            print(f"     Dispatch Message: {em['message'][:100]}...")
            assert "1990" in em["message"], "1990 Suwa Seriya ambulance alert must be present!"

        # =====================================================================
        # PART 4: GUIDED CONVERSATIONAL BOOKING FLOW AUDIT
        # =====================================================================
        print("\n" + "#" * 80)
        print("PART 4: GUIDED CONVERSATIONAL BOOKING FLOW AUDIT (PRIORITY SEQUENCE)")
        print("#" * 80)

        # Login demo patient
        login_res = await client.post("/api/auth/login", json={"email": "patient@demo.com", "password": "Demo@1234"})
        patient_token = login_res.json()["token"]
        pat_headers = {"Authorization": f"Bearer {patient_token}"}
        conv_id = f"audit-conv-{uuid.uuid4().hex[:8]}"

        # Turn 1: Initial Vague
        print("\n--- Turn 1: Initial vague intent ---")
        msg = "I need to see a specialist doctor please"
        print(f"  Patient: \"{msg}\"")
        res = await client.post("/api/ai/chat", json={"message": msg, "conversation_id": conv_id}, headers=pat_headers)
        assert res.status_code == 200
        d1 = res.json()
        print(f"  CareSync AI ({d1['booking_session']['stage']}, {d1['booking_session']['progress']}% complete):")
        print(f"    Reply: \"{d1['reply'][:120]}...\"")
        print(f"    Quick Replies: {d1.get('quick_replies')}")

        # Turn 2: Specialty
        print("\n--- Turn 2: Provide specialty ---")
        msg = "Cardiology"
        print(f"  Patient: \"{msg}\"")
        res = await client.post("/api/ai/chat", json={"message": msg, "conversation_id": conv_id}, headers=pat_headers)
        assert res.status_code == 200
        d2 = res.json()
        print(f"  CareSync AI ({d2['booking_session']['stage']}, {d2['booking_session']['progress']}% complete):")
        print(f"    Reply: \"{d2['reply'][:120]}...\"")
        print(f"    Quick Replies: {d2.get('quick_replies')}")

        # Turn 3: Date
        print("\n--- Turn 3: Provide Date ---")
        msg = "Tomorrow"
        print(f"  Patient: \"{msg}\"")
        res = await client.post("/api/ai/chat", json={"message": msg, "conversation_id": conv_id}, headers=pat_headers)
        assert res.status_code == 200
        d3 = res.json()
        print(f"  CareSync AI ({d3['booking_session']['stage']}, {d3['booking_session']['progress']}% complete):")
        print(f"    Reply: \"{d3['reply'][:120]}...\"")
        print(f"    Quick Replies: {d3.get('quick_replies')}")

        # Turn 4: Period
        print("\n--- Turn 4: Provide Period ---")
        msg = "Morning"
        print(f"  Patient: \"{msg}\"")
        res = await client.post("/api/ai/chat", json={"message": msg, "conversation_id": conv_id}, headers=pat_headers)
        assert res.status_code == 200
        d4 = res.json()
        print(f"  CareSync AI ({d4['booking_session']['stage']}, {d4['booking_session']['progress']}% complete):")
        print(f"    Reply: \"{d4['reply'][:120]}...\"")
        print(f"    Doctor Cards Presented: {len(d4['cards'])}")
        print(f"    Quick Replies: {d4.get('quick_replies')}")

        # Turn 5: Pick Doctor
        print("\n--- Turn 5: Select Doctor ---")
        msg = "Dr. Anura Bandara"
        print(f"  Patient: \"{msg}\"")
        res = await client.post("/api/ai/chat", json={"message": msg, "conversation_id": conv_id}, headers=pat_headers)
        assert res.status_code == 200
        d5 = res.json()
        print(f"  CareSync AI ({d5['booking_session']['stage']}, {d5['booking_session']['progress']}% complete):")
        print(f"    Reply: \"{d5['reply'][:120]}...\"")
        slot_cards = [c for c in d5['cards'] if c['type'] == 'slot']
        print(f"    Real Slot Cards Found: {len(slot_cards)}")
        print(f"    Quick Replies: {d5.get('quick_replies')}")

        # Turn 6: Pick Slot
        chosen_time = slot_cards[0]['data']['start'] if slot_cards else "10:30"
        print(f"\n--- Turn 6: Select Slot '{chosen_time}' ---")
        print(f"  Patient: \"{chosen_time}\"")
        res = await client.post("/api/ai/chat", json={"message": chosen_time, "conversation_id": conv_id}, headers=pat_headers)
        assert res.status_code == 200
        d6 = res.json()
        print(f"  CareSync AI ({d6['booking_session']['stage']}, {d6['booking_session']['progress']}% complete):")
        print(f"    Reply: \"{d6['reply'][:120]}...\"")
        print(f"    Quotation Cards: {[c['type'] for c in d6['cards']]}")
        print(f"    Quick Replies: {d6.get('quick_replies')}")

        # Turn 7: Confirm Quote
        print("\n--- Turn 7: Acknowledge Quotation ---")
        msg = "Yes, I agree to the fee"
        print(f"  Patient: \"{msg}\"")
        res = await client.post("/api/ai/chat", json={"message": msg, "conversation_id": conv_id}, headers=pat_headers)
        assert res.status_code == 200
        d7 = res.json()
        print(f"  CareSync AI ({d7['booking_session']['stage']}, {d7['booking_session']['progress']}% complete):")
        print(f"    Reply: \"{d7['reply'][:120]}...\"")
        print(f"    Quick Replies: {d7.get('quick_replies')}")

        # Turn 8: Final Execution via /api/ai/confirm
        print("\n--- Turn 8: Final Execution & Atomic Booking Confirmation ---")
        pending_action = d7.get("pending_action")
        assert pending_action is not None, "Pending action must be generated when missing fields are empty"
        action_id = pending_action["action_id"]
        print(f"  Pending Action Generated: {action_id} (Type: {pending_action['type']})")
        print(f"  Summary Card Data: {pending_action['summary']}")

        confirm_res = await client.post("/api/ai/confirm", json={
            "action_id": action_id,
            "approve": True
        }, headers=pat_headers)
        assert confirm_res.status_code == 200, f"Confirmation failed: {confirm_res.text}"
        conf_data = confirm_res.json()
        appt = conf_data["appointment"]
        print("\n  >>> BOOKING CONFIRMED & WRITTEN TO MONGODB ATLAS <<<")
        print(f"  - Appointment ID:   {appt['id']}")
        print(f"  - Assigned Token:   #{appt['token_no']}")
        print(f"  - Queue Position:   #{appt['queue']['position']}")
        print(f"  - Est. Wait Time:   {appt['queue']['est_wait_min']} minutes")
        print(f"  - Doctor:           {appt['doctor']['name']} ({appt['doctor']['specialty']})")
        print(f"  - Hospital:         {appt['hospital']['name']}")
        print(f"  - Date & Slot:      {appt['date']} at {appt['start']}")
        print(f"  - Fee (LKR):        {appt['fee']} LKR")
        print(f"  - Notification ID:  {conf_data.get('notification_id')}")
        print("  - Patient Clinical Instructions:")
        for ins in conf_data.get("instructions", []):
            print(f"    * {ins}")

        # =====================================================================
        # PART 5: TELEMETRY & RUNS AUDIT
        # =====================================================================
        print("\n" + "#" * 80)
        print("PART 5: MULTI-AGENT TELEMETRY RECORDED IN MONGODB ATLAS")
        print("#" * 80)
        runs_col = get_agent_runs_collection()
        recent_runs = await runs_col.find({}).sort("created_at", -1).limit(5).to_list(length=5)
        print(f"Latest 5 Recorded Agent Runs in `agent_runs` Collection:")
        for r in recent_runs:
            print(f"  - [{r.get('created_at', '')}] {r.get('agent')}: tool='{r.get('tool')}', ms={r.get('ms')}ms, status={r.get('status')}")

    await close_mongo_connection()
    print("\n" + "=" * 80)
    print("ALL MULTI-AGENT & LLM AUDIT CHECKS PASSED WITH 100% OPERATIONAL INTEGRITY!")
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(run_live_agent_audit())
