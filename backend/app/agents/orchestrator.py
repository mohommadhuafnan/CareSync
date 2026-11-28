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
    get_hospitals_collection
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

async def extract_entities_with_llm_or_fallback(message: str, current_collected: dict) -> Dict[str, Any]:
    # 1. Fallback regex/keyword extraction as reliable, instantaneous baseline
    extracted = parse_intent_and_entities(message)
    
    # 2. Attempt Gemini structured extraction if API key configured
    if settings.GEMINI_API_KEY and len(message.split()) > 3:
        prompt = (
            f"You are a medical triage and booking intent extraction system for a Sri Lankan hospital network.\n"
            f"Today's date is {date.today().isoformat()}.\n"
            f"Patient message: \"{message}\"\n"
            f"Extract any mentioned entities into strict JSON with fields:\n"
            f"- specialty: string or null\n"
            f"- date: ISO YYYY-MM-DD or null (resolve 'tomorrow' against {date.today().isoformat()})\n"
            f"- period: 'morning' | 'afternoon' | 'evening' or null\n"
            f"- doctor_name: string or null\n"
            f"- max_budget: number or null\n"
            f"- booked_for: 'self' | 'family' or null\n"
            f"- reason: brief description of patient's symptoms/reason in their own words or null\n"
            f"Respond ONLY with valid JSON."
        )
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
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
                            if v is not None and k not in extracted:
                                extracted[k] = v
        except Exception:
            pass
                
    return extracted

async def process_conversational_chat(
    message: str,
    conversation_id: str,
    current_user: dict,
    language_override: Optional[str] = "en"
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

    # 3. ENTITY EXTRACTION
    new_entities = await extract_entities_with_llm_or_fallback(message, collected)
    
    # Filter out generic assumption of "General Medicine" when user only said "doctor"
    if new_entities.get("specialty"):
        spec_lower = str(new_entities["specialty"]).lower()
        if spec_lower in ["doctor", "medicine", "general medicine"]:
            if not any(k in message.lower() for k in ["general physician", "fever", "cough", "cold", "flu", "checkup", "gp"]):
                new_entities["specialty"] = None
    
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

    # Check for direct slot selection by matching time if doctor & date known
    if "slot_time" in new_entities and collected.get("doctor_id") and collected.get("date"):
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
