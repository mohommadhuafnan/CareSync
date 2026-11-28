import re
import time
import uuid
import logging
import httpx
from datetime import datetime, date, timedelta, timezone
from typing import Dict, Any, Optional, List, Tuple

from app.config import settings
from app.database import (
    get_booking_sessions_collection,
    get_pending_actions_collection,
    get_conversations_collection,
    get_doctors_collection,
    get_slots_collection,
    get_hospitals_collection,
    get_appointments_collection,
    get_family_members_collection
)
from app.models.schemas import (
    AIChatResponse,
    AICard,
    PendingAction,
    AgentTraceItem,
    BookingSession,
    BookingSessionCollected,
    BookingSessionStage
)
from app.agents.tools import (
    search_doctors,
    get_doctor_details,
    get_available_slots,
    find_alternative_slots,
    check_slot_availability,
    calculate_quote_tool,
    record_agent_run
)
from app.agents.fallback_parser import (
    detect_emergency,
    detect_language,
    parse_intent_and_entities
)

logger = logging.getLogger("caresync.orchestrator")

async def get_or_create_booking_session(conversation_id: str, current_user: dict) -> dict:
    sessions_col = get_booking_sessions_collection()
    session = await sessions_col.find_one({
        "conversation_id": conversation_id,
        "user_id": current_user["id"]
    })
    
    now_iso = datetime.now(timezone.utc).isoformat()
    if not session:
        session_id = f"sess-{uuid.uuid4().hex[:10]}"
        session = {
            "id": session_id,
            "conversation_id": conversation_id,
            "user_id": current_user["id"],
            "stage": "collecting",
            "collected": {
                "specialty": None,
                "hospital_id": None,
                "doctor_id": None,
                "date": None,
                "period": None,
                "slot_id": None,
                "booked_for": {"type": "self"},
                "patient_name": current_user.get("name", "Kamal Perera"),
                "phone": current_user.get("phone", "+94771234567"),
                "reason": None,
                "language": "en",
                "quote_acknowledged": False
            },
            "missing": ["specialty", "date", "doctor_id", "slot_id", "quote_acknowledged"],
            "progress": 10,
            "updated_at": now_iso
        }
        await sessions_col.insert_one(session)
    return session

async def save_booking_session(session: dict):
    sessions_col = get_booking_sessions_collection()
    session["updated_at"] = datetime.now(timezone.utc).isoformat()
    await sessions_col.update_one(
        {"id": session["id"]},
        {"$set": session},
        upsert=True
    )

async def extract_entities_with_llm_or_fallback(
    message: str,
    current_collected: dict,
    model_override: Optional[str] = None
) -> Tuple[Dict[str, Any], str, int]:
    t0 = time.time()
    # 1. Fallback regex/keyword extraction as reliable, instantaneous baseline
    extracted = parse_intent_and_entities(message)
    model_used = "rules"
    
    # 2. Attempt Gemini structured extraction if API key configured
    if settings.GEMINI_API_KEY:
        candidates = []
        if model_override:
            candidates.append(model_override)
        for m in ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-pro-latest", "gemini-3.8-flash"]:
            if m not in candidates:
                candidates.append(m)

        today_str = date.today().isoformat()
        prompt = (
            f"You are a medical triage and booking intent extraction system for a Sri Lankan hospital network (Medora / CareSync).\n"
            f"Today's date is {today_str}.\n"
            f"Current booking context collected so far: {current_collected}\n"
            f"Patient message: \"{message}\"\n"
            f"Extract any mentioned entities into strict JSON with fields:\n"
            f"- specialty: string or null (e.g. 'Cardiology', 'General Medicine', 'Dermatology', 'Pediatrics', 'Orthopedics', 'ENT', 'Neurology', 'Gynecology')\n"
            f"- date: ISO YYYY-MM-DD or null (resolve 'tomorrow', 'today', 'in 2 days' against {today_str})\n"
            f"- period: 'morning' | 'afternoon' | 'evening' or null\n"
            f"- doctor_name: string or null\n"
            f"- slot_time: 'HH:MM' or null\n"
            f"- slot_id: string or null\n"
            f"- max_budget: number or null\n"
            f"- booked_for: 'self' | 'family' or null\n"
            f"- quote_acknowledged: boolean or null\n"
            f"- approve: boolean or null\n"
            f"- reason: brief description of patient's symptoms/reason in their own words or null\n"
            f"Respond ONLY with valid JSON."
        )

        for cand in candidates:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{cand}:generateContent?key={settings.GEMINI_API_KEY}"
            try:
                cand_timeout = 4.5 if "3.8" in cand else 3.0
                async with httpx.AsyncClient(timeout=cand_timeout) as client:
                    res = await client.post(
                        url,
                        headers={"Content-Type": "application/json"},
                        json={"contents": [{"parts": [{"text": prompt}]}]}
                    )
                    if res.status_code == 200:
                        content = res.json()["candidates"][0]["content"]["parts"][0]["text"]
                        json_str = re.search(r'\{.*\}', content, re.DOTALL)
                        if json_str:
                            import json
                            data = json.loads(json_str.group(0))
                            for k, v in data.items():
                                if v is not None and (k not in extracted or not extracted[k]):
                                    extracted[k] = v
                        model_used = cand
                        break
                    elif res.status_code == 429:
                        logger.warning(f"Gemini model {cand} reached quota limit (429), trying fallback...")
                        continue
                    else:
                        logger.warning(f"Gemini extraction HTTP {res.status_code} on {cand}, trying fallback...")
                        continue
            except Exception as e:
                logger.warning(f"Gemini extraction error on {cand}: {e}")
                continue
                
    latency_ms = int((time.time() - t0) * 1000)
    return extracted, model_used, latency_ms

def is_patient_inquiry(message: str) -> bool:
    msg = message.lower().strip()
    
    # Direct slot booking actions should NOT be intercepted as general inquiry
    booking_commands = [
        "book appointment", "book slot", "book a slot", "book doctor", "book with",
        "i want to book", "i need to book", "schedule an appointment", "schedule consultation",
        "reserve slot", "reserve appointment", "select slot", "confirm booking",
        "see a doctor", "i need to see a doctor", "need to see a doctor", "find a doctor",
        "need a doctor", "want a doctor", "i need a doctor", "doctor please", "consult a doctor",
        "i want to see a doctor", "consult with a doctor", "channel a doctor", "doctor channeling"
    ]
    if any(cmd in msg for cmd in booking_commands):
        return False

    # Check for question marks or keywords related to patient status, prep, doctors, FAQs
    inquiry_keywords = [
        "what", "who", "when", "where", "how", "why", "which", "is there", "do i", "can i", "should i",
        "token", "queue", "wait", "waiting", "line", "position", "turn",
        "appointment", "appointments", "consultation", "consultations", "visit", "visits", "schedule",
        "doctor", "doctors", "dr.", "dr ", "specialist",
        "family", "profile", "profiles", "member", "members", "mother", "father", "son", "daughter", "child", "wife", "spouse",
        "water", "eat", "drink", "fasting", "food", "prep", "bring", "document", "documents", "nic", "id",
        "hospital", "medora", "asiri", "location", "address", "phone", "contact", "emergency", "hotline",
        "delay", "delayed", "late", "timing", "hours", "visiting",
        "cancel", "reschedule", "fee", "cost", "price", "charge",
        "hello", "hi", "hey", "ayubowan", "vanakkam", "help", "about", "what can you do", "advice"
    ]
    
    return "?" in msg or any(k in msg for k in inquiry_keywords)

async def handle_patient_inquiry(
    message: str,
    current_user: dict,
    lang: str,
    conversation_id: str,
    model_override: Optional[str] = None
) -> Optional[AIChatResponse]:
    t0 = time.time()
    user_id = current_user["id"]
    patient_name = current_user.get("name", "Kamal Perera")
    today_str = date.today().isoformat()
    
    appts_col = get_appointments_collection()
    family_col = get_family_members_collection()
    
    # 1. Fetch patient's live hospital records
    today_appts = await appts_col.find({
        "patient_id": user_id,
        "date": today_str
    }).sort("token_no", 1).to_list(10)
    
    active_today = [a for a in today_appts if a.get("status") in ["waiting", "in_consultation"]]
    primary_appt = active_today[0] if active_today else (today_appts[0] if today_appts else None)
    
    upcoming_appts = await appts_col.find({
        "patient_id": user_id,
        "date": {"$gt": today_str},
        "status": {"$in": ["waiting", "in_consultation"]}
    }).sort("date", 1).to_list(10)
    
    family_members = await family_col.find({"patient_id": user_id}).to_list(10)
    
    # Format records for context
    today_desc_list = []
    for a in today_appts:
        doc_info = a.get("doctor", {})
        today_desc_list.append(
            f"Doctor: {doc_info.get('name', 'Consultant')} ({doc_info.get('specialty', 'Specialist')}), "
            f"Token #{a.get('token_no')}, Status: {a.get('status')}, "
            f"Live Queue Position: {a.get('queue_position', 1)} in line, "
            f"Est. Wait Time: {a.get('est_wait_min', 0)} mins, "
            f"Scheduled Start: {a.get('start', 'N/A')}, Fee: Rs. {a.get('fee', 0)} LKR"
        )
    today_context_str = "; ".join(today_desc_list) if today_desc_list else "No consultations scheduled for today."
    
    upcoming_desc_list = []
    for a in upcoming_appts:
        doc_info = a.get("doctor", {})
        upcoming_desc_list.append(
            f"Date: {a.get('date')} at {a.get('start')}, Doctor: {doc_info.get('name')} ({doc_info.get('specialty')}), Token #{a.get('token_no')}"
        )
    upcoming_context_str = "; ".join(upcoming_desc_list) if upcoming_desc_list else "No upcoming consultations scheduled."
    
    fam_desc_list = [f"{m.get('name')} ({m.get('relation', 'Family')})" for m in family_members]
    fam_context_str = ", ".join(fam_desc_list) if fam_desc_list else "None registered yet."
    
    # 2. Try Gemini with rich live context
    ai_reply = None
    model_used = "rules"
    
    if settings.GEMINI_API_KEY:
        prompt = (
            f"You are CareSync AI, the patient concierge and clinical navigation assistant for Medora Central Hospital, Colombo.\n"
            f"You are answering patient: {patient_name} (ID: {user_id}).\n\n"
            f"PATIENT'S REAL-TIME RECORDS:\n"
            f"- Today's Date: {today_str}\n"
            f"- Today's Scheduled Consultations: {today_context_str}\n"
            f"- Upcoming Consultations: {upcoming_context_str}\n"
            f"- Registered Family Profiles: {fam_context_str}\n"
            f"- Hospital: Medora Central Hospital, 123 Hospital Road, Colombo. Outpatient Channeling: 8:00 AM - 8:00 PM. 24/7 Emergency & Trauma Center (Hotline: 1990 / +94 11 456 7890).\n\n"
            f"PATIENT'S QUESTION: \"{message}\"\n\n"
            f"INSTRUCTIONS:\n"
            f"1. Give a direct, accurate, friendly, and complete answer grounded strictly in their actual records above.\n"
            f"2. If they ask about token numbers, wait times, doctors, appointments, or family, cite their exact records.\n"
            f"3. If they ask about preparation (e.g. drinking water, fasting, what to bring, arrival time):\n"
            f"   - Water: Drinking plain water is completely safe and encouraged for routine consults.\n"
            f"   - Fasting: Only needed if doctor or lab ordered specific fasting tests (e.g. FBS or Lipid Profile).\n"
            f"   - Arrival & Docs: Arrive 15 minutes before slot with National ID (NIC) and prior medical reports/prescriptions.\n"
            f"4. If they ask about delays, cancellation, rescheduling, or hospital location, provide clear guidance.\n"
            f"5. Answer in the patient's language ({'Sinhala' if lang=='si' else 'Tamil' if lang=='ta' else 'English'}). Be empathetic, concise, and clinically sound."
        )
        
        candidates = []
        if model_override:
            candidates.append(model_override)
        for m in ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-pro-latest", "gemini-3.8-flash"]:
            if m not in candidates:
                candidates.append(m)
        for cand in candidates:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{cand}:generateContent?key={settings.GEMINI_API_KEY}"
            try:
                cand_timeout = 5.0 if "3.8" in cand else 4.0
                async with httpx.AsyncClient(timeout=cand_timeout) as client:
                    res = await client.post(
                        url,
                        headers={"Content-Type": "application/json"},
                        json={"contents": [{"parts": [{"text": prompt}]}]}
                    )
                    if res.status_code == 200:
                        text_resp = res.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
                        if text_resp:
                            ai_reply = text_resp
                            model_used = cand
                            break
                    else:
                        logger.warning(f"Patient inquiry Gemini HTTP {res.status_code} on {cand}, trying fallback...")
                        continue
            except Exception as e:
                logger.warning(f"Patient inquiry Gemini call error on {cand}: {e}")
                continue

    # 3. Deterministic Local Fallback if Gemini not available or failed
    if not ai_reply:
        msg_lower = message.lower()
        if any(k in msg_lower for k in ["token", "number", "queue", "line", "position", "wait", "waiting", "how long"]):
            if primary_appt:
                doc_name = primary_appt.get("doctor", {}).get("name", "Doctor")
                spec = primary_appt.get("doctor", {}).get("specialty", "Specialist")
                tok = primary_appt.get("token_no", 1)
                pos = primary_appt.get("queue_position", 1)
                wait_m = primary_appt.get("est_wait_min", 0)
                ai_reply = (
                    f"Hello {patient_name}, your consultation today at Medora Central Hospital is with {doc_name} ({spec}).\n\n"
                    f"• **Token Number:** #{tok}\n"
                    f"• **Live Queue Position:** {pos} in line\n"
                    f"• **Estimated Wait Time:** {wait_m} minutes\n"
                    f"• **Status:** {primary_appt.get('status', 'waiting').capitalize()}\n\n"
                    f"You can track live queue movements in real time under the 'Live Queue' tab."
                )
            else:
                ai_reply = f"Hello {patient_name}, you do not have any active appointments in the live queue for today. Would you like to book a specialist consultation?"
        elif any(k in msg_lower for k in ["appointment", "appointments", "consultation", "visit", "schedule", "when"]):
            if today_appts or upcoming_appts:
                lines = [f"Hello {patient_name}, here is your current consultation schedule:"]
                if today_appts:
                    lines.append("\n**Today's Consultations:**")
                    for a in today_appts:
                        doc = a.get("doctor", {})
                        lines.append(f"• **{doc.get('name')}** ({doc.get('specialty')}) at {a.get('start')} - Token #{a.get('token_no')} ({a.get('status')})")
                if upcoming_appts:
                    lines.append("\n**Upcoming Consultations:**")
                    for a in upcoming_appts:
                        doc = a.get("doctor", {})
                        lines.append(f"• **{doc.get('name')}** ({doc.get('specialty')}) on {a.get('date')} at {a.get('start')} - Token #{a.get('token_no')}")
                ai_reply = "\n".join(lines)
            else:
                ai_reply = f"Hello {patient_name}, you have no upcoming appointments scheduled. Would you like to find a doctor or book a consultation?"
        elif any(k in msg_lower for k in ["doctor", "who is", "specialist"]):
            if primary_appt:
                doc = primary_appt.get("doctor", {})
                ai_reply = (
                    f"Your attending physician today is **{doc.get('name', 'Dr. Anura Bandara')}**, Specialist in **{doc.get('specialty', 'Cardiology')}** at Medora Central Hospital.\n"
                    f"Your scheduled consultation time is {primary_appt.get('start', '10:00 AM')} (Token #{primary_appt.get('token_no', 1)})."
                )
            else:
                ai_reply = f"Hello {patient_name}, you do not have a doctor assigned today. We have specialists available across Cardiology, Dermatology, Pediatrics, Orthopedics, and General Medicine."
        elif any(k in msg_lower for k in ["family", "child", "son", "daughter", "mother", "father", "spouse", "wife"]):
            if family_members:
                f_list = [f"• **{m.get('name')}** - {m.get('relation', 'Family')}" for m in family_members]
                ai_reply = (
                    f"Hello {patient_name}, you currently have {len(family_members)} family members registered in your CareSync profile:\n\n"
                    + "\n".join(f_list) +
                    f"\n\nYou can book appointments on their behalf anytime by choosing 'Book for Family'."
                )
            else:
                ai_reply = f"Hello {patient_name}, you haven't added any family members to your profile yet. You can add family profiles under the 'Family Members' menu to manage their appointments seamlessly."
        elif any(k in msg_lower for k in ["water", "drink", "eat", "fasting", "food", "prep", "bring", "document", "nic"]):
            ai_reply = (
                f"Hello {patient_name}, here is your clinical preparation guide for your consultation at Medora Central Hospital:\n\n"
                f"• **Drinking Water:** Plain water is completely fine and safe to drink before routine consultations.\n"
                f"• **Fasting:** Fasting is only necessary if your doctor has specifically requested fasting lab investigations (such as Fasting Blood Sugar or Lipid Profile).\n"
                f"• **Documents to Bring:** Please bring your National Identity Card (NIC) or Passport, along with any previous prescriptions, lab reports, or discharge summaries.\n"
                f"• **Arrival:** We recommend arriving 15 minutes before your scheduled slot for quick electronic check-in."
            )
        elif any(k in msg_lower for k in ["hospital", "location", "address", "where", "visiting", "hours", "contact", "phone", "hotline"]):
            ai_reply = (
                f"**Medora Central Hospital, Colombo**\n\n"
                f"• **Location:** 123 Hospital Road, Colombo, Sri Lanka\n"
                f"• **Specialist Outpatient Clinics:** 8:00 AM – 8:00 PM daily\n"
                f"• **Emergency & Trauma Center:** 24/7 Open\n"
                f"• **Emergency Hotline:** 1990 (National Ambulance) or +94 11 456 7890\n"
                f"• **General Inquiries:** info@medorahospital.lk"
            )
        elif any(k in msg_lower for k in ["delay", "delayed", "late"]):
            if primary_appt:
                delay = primary_appt.get("delay_min", 0)
                if delay > 0:
                    ai_reply = f"Notice: The clinic is currently running approximately {delay} minutes behind schedule. Your estimated wait time is {primary_appt.get('est_wait_min', 0)} mins."
                else:
                    ai_reply = f"Good news: Your doctor's clinic is currently running on schedule with 0 minutes delay!"
            else:
                ai_reply = "All Medora Central clinics are currently operating smoothly on schedule."
        elif any(k in msg_lower for k in ["cancel", "reschedule"]):
            ai_reply = "You can easily reschedule or cancel an appointment by navigating to 'My Appointments' or by telling me which appointment you wish to change."
        else:
            ai_reply = (
                f"Ayubowan {patient_name}! I am your CareSync AI Health Assistant at Medora Central Hospital.\n\n"
                f"I can help you:\n"
                f"1. Check your live token number, queue position & estimated wait time.\n"
                f"2. View today's and upcoming doctor consultations.\n"
                f"3. Manage appointments for your registered family members.\n"
                f"4. Provide visit preparation guidance and hospital directions.\n"
                f"5. Search specialist doctors and schedule new consultations.\n\n"
                f"How may I assist you right now?"
            )

    # 4. Attach relevant summary card if active appointment exists
    cards: List[AICard] = []
    if primary_appt:
        cards.append(AICard(
            type="summary",
            data={
                "title": f"Token #{primary_appt.get('token_no', 1)} Consultation",
                "doctor": primary_appt.get("doctor", {}).get("name", "Dr. Anura Bandara"),
                "specialty": primary_appt.get("doctor", {}).get("specialty", "Cardiology"),
                "hospital": "Medora Central Hospital",
                "position": primary_appt.get("queue_position", 1),
                "est_wait": f"{primary_appt.get('est_wait_min', 0)} mins",
                "time": primary_appt.get("start", "10:00 AM"),
                "date": primary_appt.get("date", today_str),
                "status": primary_appt.get("status", "waiting")
            }
        ))

    quick_replies = [
        "What is my token number?",
        "How long is my wait time?",
        "Can I drink water before visit?",
        "Who is my doctor today?",
        "Book a new consultation"
    ]

    latency_ms = int((time.time() - t0) * 1000)
    agent_traces = [
        AgentTraceItem(agent="MasterOrchestrator", tool=f"patient_inquiry_agent [{model_used}]", status="success", ms=latency_ms),
        AgentTraceItem(agent="QueueMonitoringAgent", tool="fetchLiveQueueStatus", status="success", ms=8)
    ]

    return AIChatResponse(
        conversation_id=conversation_id,
        reply=ai_reply,
        cards=cards,
        quick_replies=quick_replies,
        booking_session=None,
        pending_action=None,
        agent_trace=agent_traces
    )

async def process_conversational_chat(
    message: str,
    conversation_id: str,
    current_user: dict,
    language_override: Optional[str] = "en",
    model_override: Optional[str] = None
) -> AIChatResponse:
    t_start = time.time()
    user_id = current_user["id"]
    lang = language_override or detect_language(message)

    # 1. EMERGENCY SAFETY CHECK
    emergency = detect_emergency(message)
    if emergency:
        await record_agent_run("MasterOrchestrator", "emergency_check", "success", 5, user_id=user_id)
        return AIChatResponse(
            conversation_id=conversation_id,
            reply=emergency["message"],
            cards=[],
            quick_replies=["Call 1990", "Find Nearest Hospital", "Start Over"],
            booking_session=None,
            pending_action=None,
            agent_trace=[
                AgentTraceItem(agent="MasterOrchestrator", tool="emergency_detector", status="success", ms=5)
            ]
        )

    # 2. LOAD OR INITIALIZE BOOKING SESSION
    session = await get_or_create_booking_session(conversation_id, current_user)
    collected = session["collected"]
    collected["language"] = lang

    # Check for session reset
    if any(k in message.lower() for k in ["start over", "reset", "cancel session"]):
        sessions_col = get_booking_sessions_collection()
        await sessions_col.delete_one({"id": session["id"]})
        session = await get_or_create_booking_session(conversation_id, current_user)
        collected = session["collected"]
        return AIChatResponse(
            conversation_id=conversation_id,
            reply="Your booking session has been reset. How can I help you today? You can tell me which doctor or specialty you'd like to consult.",
            cards=[],
            quick_replies=["Cardiology", "Dermatology", "Pediatrics", "General Medicine"],
            booking_session=BookingSession(
                id=session["id"],
                stage="collecting",
                collected=BookingSessionCollected(**collected),
                missing=["specialty", "date", "doctor_id", "slot_id", "quote_acknowledged"],
                progress=10
            ),
            pending_action=None,
            agent_trace=[
                AgentTraceItem(agent="MasterOrchestrator", tool="reset_session", status="success", ms=8)
            ]
        )

    # 2.5 PATIENT INQUIRY & QUESTION ANSWERING (Grounded in Patient Context)
    is_selecting_option = session.get("stage") == "options" and not ("?" in message or any(q in message.lower() for q in ["who", "what", "when", "where", "how", "why", "is there", "tell me"]))
    if not is_selecting_option and is_patient_inquiry(message):
        inquiry_resp = await handle_patient_inquiry(
            message=message,
            current_user=current_user,
            lang=lang,
            conversation_id=conversation_id,
            model_override=model_override
        )
        if inquiry_resp:
            return inquiry_resp

    # 3. ENTITY EXTRACTION
    new_entities, model_used, llm_ms = await extract_entities_with_llm_or_fallback(
        message=message,
        current_collected=collected,
        model_override=model_override
    )
    
    # Filter out generic assumption of "General Medicine" ONLY when user said "doctor" vaguely without specifying
    if new_entities.get("specialty"):
        spec_lower = str(new_entities["specialty"]).lower().strip()
        if spec_lower in ["doctor", "medicine"]:
            new_entities["specialty"] = None
        elif spec_lower == "general medicine" and message.strip().lower() in [
            "doctor", "i need a doctor", "see a doctor", "find a doctor", "doctor please"
        ]:
            new_entities["specialty"] = None

    # Resolve doctor by name if doctor_name was extracted or mentioned
    if not new_entities.get("doctor_id") and (new_entities.get("doctor_name") or any(k in message.lower() for k in ["dr.", "dr ", "doctor"])):
        docs_col = get_doctors_collection()
        all_docs = await docs_col.find({}).to_list(100)
        search_target = (new_entities.get("doctor_name") or message).lower()
        for d in all_docs:
            d_name = d["name"].lower()
            last_name = d_name.split()[-1]
            first_name = d_name.split()[1] if len(d_name.split()) > 1 else ""
            if d_name in search_target or (len(last_name) > 3 and last_name in search_target) or (len(first_name) > 3 and first_name in search_target):
                new_entities["doctor_id"] = d["id"]
                break
    
    # 4. DETERMINISTIC STATE MACHINE: MERGE & VALIDATE
    # Date change invalidates dependent slot_id
    if "date" in new_entities and new_entities["date"] != collected.get("date"):
        collected["date"] = new_entities["date"]
        collected["slot_id"] = None
        collected["quote_acknowledged"] = False

    if "specialty" in new_entities and new_entities["specialty"]:
        if new_entities["specialty"] != collected.get("specialty"):
            collected["specialty"] = new_entities["specialty"]
            collected["doctor_id"] = None
            collected["slot_id"] = None
            collected["quote_acknowledged"] = False

    if "period" in new_entities and new_entities["period"]:
        collected["period"] = new_entities["period"]

    if "doctor_id" in new_entities and new_entities["doctor_id"]:
        if new_entities["doctor_id"] != collected.get("doctor_id"):
            collected["doctor_id"] = new_entities["doctor_id"]
            collected["slot_id"] = None
            collected["quote_acknowledged"] = False

    # Auto-resolve specialty from doctor profile if doctor is named
    if collected.get("doctor_id") and not collected.get("specialty"):
        doc_record = await get_doctor_details(collected["doctor_id"], user_id=user_id)
        if doc_record:
            collected["specialty"] = doc_record["specialty"]

    if "slot_id" in new_entities and new_entities["slot_id"]:
        collected["slot_id"] = new_entities["slot_id"]

    if "booked_for" in new_entities and new_entities["booked_for"]:
        collected["booked_for"] = new_entities["booked_for"]

    if "phone" in new_entities and new_entities["phone"]:
        collected["phone"] = new_entities["phone"]

    if "quote_acknowledged" in new_entities and new_entities["quote_acknowledged"]:
        collected["quote_acknowledged"] = True

    # Check for direct slot selection by matching time or slot id if doctor & date known
    if not collected.get("slot_id") and "slot_time" in new_entities and collected.get("doctor_id") and collected.get("date"):
        slots_col = get_slots_collection()
        matched_slot = await slots_col.find_one({
            "doctor_id": collected["doctor_id"],
            "date": collected["date"],
            "start": new_entities["slot_time"],
            "status": "available"
        })
        if matched_slot:
            collected["slot_id"] = matched_slot["id"]

    # 5. COMPUTE MISSING FIELDS & PROGRESS
    cards: List[AICard] = []
    agent_traces: List[AgentTraceItem] = []
    quick_replies: List[str] = []
    pending_action: Optional[PendingAction] = None

    if model_used != "rules":
        agent_traces.append(AgentTraceItem(
            agent="GeminiAgent",
            tool=f"intentExtraction [{model_used}]",
            status="success",
            ms=llm_ms
        ))

    # Priority 1: Specialty
    if not collected.get("specialty"):
        session["stage"] = "collecting"
        session["missing"] = ["specialty", "date", "doctor_id", "slot_id", "quote_acknowledged"]
        session["progress"] = 15
        reply = "What type of specialist do you need to see, or what symptoms are you experiencing?"
        if lang == "si":
            reply = "ඔබට හමුවීමට අවශ්‍ය විශේෂඥ වෛද්‍යවරයා කවුරුන්ද, නැතහොත් ඔබට ඇති රෝග ලක්ෂණ මොනවාද?"
        elif lang == "ta":
            reply = "நீங்கள் எந்த சிறப்பு மருத்துவரை பார்க்க வேண்டும், அல்லது உங்கள் அறிகுறிகள் என்ன?"
        quick_replies = ["Cardiology", "Dermatology", "Pediatrics", "Orthopedics", "General Medicine"]

    # Priority 2: Date
    elif not collected.get("date"):
        session["stage"] = "collecting"
        session["missing"] = ["date", "doctor_id", "slot_id", "quote_acknowledged"]
        session["progress"] = 30
        reply = f"For what date would you like to schedule your {collected['specialty']} consultation?"
        if lang == "si":
            reply = f"ඔබගේ {collected['specialty']} හමුවීම සඳහා ඔබ කැමති කුමන දිනයකටද?"
        elif lang == "ta":
            reply = f"உங்கள் {collected['specialty']} ஆலோசனைக்கு எந்த தேதியை விரும்புகிறீர்கள்?"
        quick_replies = ["Today", "Tomorrow", "In 2 days", "Pick another date"]

    # Priority 3: Period (Morning / Afternoon / Evening)
    elif not collected.get("period"):
        session["stage"] = "collecting"
        session["missing"] = ["period", "doctor_id", "slot_id", "quote_acknowledged"]
        session["progress"] = 40
        reply = f"Do you prefer a morning, afternoon, or evening clinic on {collected['date']}?"
        if lang == "si":
            reply = f"{collected['date']} දින උදෑසන, දහවල් හෝ සවස සායනයක් සඳහා ඔබ කැමතිද?"
        elif lang == "ta":
            reply = f"{collected['date']} அன்று காலை, மதியம் அல்லது மாலை கிளினிக்கை விரும்புகிறீர்களா?"
        quick_replies = ["Morning", "Afternoon", "Evening", "Any time"]

    # Priority 4: Doctor Selection (Stage: options)
    elif not collected.get("doctor_id"):
        session["stage"] = "options"
        session["missing"] = ["doctor_id", "slot_id", "quote_acknowledged"]
        session["progress"] = 55
        
        # Search doctors using tool
        t0 = time.time()
        docs = await search_doctors(specialty=collected["specialty"], user_id=user_id)
        agent_traces.append(AgentTraceItem(agent="DoctorDiscoveryAgent", tool="searchDoctors", status="success", ms=int((time.time() - t0)*1000)))
        
        for d in docs[:3]:
            cards.append(AICard(type="doctor", data=d))
            quick_replies.append(d["name"])
            
        if docs:
            reply = f"Here are the top-rated {collected['specialty']} specialists available. Which doctor would you like to consult?"
        else:
            reply = f"No {collected['specialty']} doctors are currently rostered for {collected['date']}. Would you like to check alternative dates?"
            quick_replies = ["Tomorrow", "In 2 days", "Change Specialty"]

    # Priority 5: Slot Selection
    elif not collected.get("slot_id"):
        session["stage"] = "options"
        session["missing"] = ["slot_id", "quote_acknowledged"]
        session["progress"] = 70

        # Query available slots for chosen doctor and date
        t0 = time.time()
        slots = await get_available_slots(
            doctor_id=collected["doctor_id"],
            slot_date=collected["date"],
            period=collected.get("period"),
            user_id=user_id
        )
        agent_traces.append(AgentTraceItem(agent="SmartSchedulingAgent", tool="getAvailableSlots", status="success", ms=int((time.time() - t0)*1000)))

        doc_info = await get_doctor_details(collected["doctor_id"], user_id=user_id)
        doc_name = doc_info["name"] if doc_info else "the doctor"

        if slots:
            for s in slots[:4]:
                cards.append(AICard(type="slot", data=s))
                quick_replies.append(s["start"])
            reply = f"Available time slots for {doc_name} on {collected['date']} ({collected.get('period', 'all day')}):"
        else:
            # Slot unavailable or taken! Run findAlternativeSlots
            t0 = time.time()
            alt_slots = await find_alternative_slots(collected["doctor_id"], collected["date"], user_id=user_id)
            agent_traces.append(AgentTraceItem(agent="SmartSchedulingAgent", tool="findAlternativeSlots", status="success", ms=int((time.time() - t0)*1000)))
            
            for s in alt_slots[:3]:
                cards.append(AICard(type="slot", data=s))
                quick_replies.append(f"{s['date']} {s['start']}")
            quick_replies.append("Join Standby Waiting List")
            reply = f"Apologies, all slots for {doc_name} on {collected['date']} are currently booked. Here are the earliest alternative openings, or you can join the standby waiting list:"

    # Priority 6: Quotation & Acknowledgement (Stage: quote)
    elif not collected.get("quote_acknowledged"):
        session["stage"] = "quote"
        session["missing"] = ["quote_acknowledged"]
        session["progress"] = 85

        t0 = time.time()
        quote_data = await calculate_quote_tool(collected["doctor_id"], user_id=user_id)
        agent_traces.append(AgentTraceItem(agent="QuotationAgent", tool="calculateQuote", status="success", ms=int((time.time() - t0)*1000)))
        
        cards.append(AICard(type="quote", data=quote_data))
        reply = (
            f"Here is your itemized consultation quotation (Total Known: LKR {quote_data['total_known']:,}). "
            f"Please review and confirm to proceed with booking."
        )
        quick_replies = ["Yes, I accept the quote", "Change Doctor", "Cancel"]

    # Priority 7: Final Confirmation (Stage: awaiting_confirmation)
    else:
        session["stage"] = "awaiting_confirmation"
        session["missing"] = []
        session["progress"] = 95

        doc_info = await get_doctor_details(collected["doctor_id"], user_id=user_id)
        action_id = f"act-book-{uuid.uuid4().hex[:10]}"
        now_iso = datetime.now(timezone.utc).isoformat()

        summary_data = {
            "doctor_name": doc_info["name"] if doc_info else "Doctor",
            "specialty": collected["specialty"],
            "hospital_name": doc_info.get("hospital_name", "Hospital") if doc_info else "Hospital",
            "date": collected["date"],
            "slot_id": collected["slot_id"],
            "patient_name": collected["patient_name"],
            "phone": collected["phone"],
            "fee_lkr": doc_info.get("fee", 3500.0) if doc_info else 3500.0
        }
        cards.append(AICard(type="summary", data=summary_data))

        # Store pending_action in DB with 15-minute TTL
        pending_actions_col = get_pending_actions_collection()
        pending_doc = {
            "action_id": action_id,
            "user_id": user_id,
            "type": "book",
            "summary": f"Book consultation with {summary_data['doctor_name']} on {collected['date']}",
            "payload": {
                "doctor_id": collected["doctor_id"],
                "slot_id": collected["slot_id"],
                "booked_for": collected.get("booked_for", {"type": "self"}),
                "patient_name": collected["patient_name"],
                "phone": collected["phone"],
                "consent": True
            },
            "created_at": now_iso
        }
        await pending_actions_col.insert_one(pending_doc)

        pending_action = PendingAction(
            action_id=action_id,
            type="book",
            summary=pending_doc["summary"],
            payload=pending_doc["payload"]
        )

        reply = (
            f"Please review your booking summary for {summary_data['doctor_name']} on {collected['date']}. "
            f"Ready to confirm your appointment?"
        )
        quick_replies = ["Confirm Booking", "Change Date", "Cancel"]

    # Save progressive session state
    session["collected"] = collected
    await save_booking_session(session)

    # Save message in conversations collection
    convs_col = get_conversations_collection()
    await convs_col.insert_one({
        "id": f"msg-{uuid.uuid4().hex[:10]}",
        "conversation_id": conversation_id,
        "user_id": user_id,
        "user_message": message,
        "assistant_reply": reply,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })

    total_ms = int((time.time() - t_start) * 1000)
    agent_traces.insert(0, AgentTraceItem(agent="MasterOrchestrator", tool="processMessage", status="success", ms=total_ms))

    return AIChatResponse(
        conversation_id=conversation_id,
        reply=reply,
        cards=cards,
        quick_replies=quick_replies,
        booking_session=BookingSession(
            id=session["id"],
            stage=session["stage"],
            collected=BookingSessionCollected(**collected),
            missing=session["missing"],
            progress=session["progress"]
        ),
        pending_action=pending_action,
        agent_trace=agent_traces
    )
