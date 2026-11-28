import re
from datetime import date, timedelta
from typing import Dict, Any, Optional, Tuple

EMERGENCY_KEYWORDS_EN = [
    "chest pain", "heart attack", "cannot breathe", "can't breathe",
    "shortness of breath", "severe bleeding", "unconscious",
    "stroke", "choking", "head injury", "convulsion", "seizure"
]

EMERGENCY_KEYWORDS_SI = [
    "පපුවේ වේදනාව", "පපුවේ කැක්කුම", "හුස්ම ගන්න අමාරුයි",
    "හුස්ම", "ලේ ගැලීම", "සිහි නැති", "අංශභාගය", "හදිසි"
]

EMERGENCY_KEYWORDS_TA = [
    "நெஞ்சு வலி", "மூச்சு திணறல்", "மூச்சு விட முடியவில்லை",
    "அதிக ரத்தப்போக்கு", "மயக்கம்", "பக்கவாதம்", "அவசர"
]

SPECIALTY_MAP = {
    "cardiology": ["cardio", "cardiologist", "heart", "chest pain", "palpitation", "cardiac", "හදවත", "இதயம்"],
    "dermatology": ["derma", "dermatologist", "skin", "rash", "acne", "eczema", "hair", "සම", "தோல்"],
    "pediatrics": ["pediatrician", "pediatric", "child", "baby", "infant", "toddler", "ළමා", "குழந்தை"],
    "orthopedics": ["orthopedic", "ortho", "bone", "joint", "fracture", "knee", "spine", "arthritis", "ඇටකටු", "எலும்பு"],
    "ent": ["ent", "ear", "nose", "throat", "sinus", "hearing", "tonsil", "කන", "නාසය", "காது"],
    "neurology": ["neuro", "neurologist", "brain", "headache", "migraine", "nerve", "stroke", "dizziness", "ස්නායු", "நரம்பு"],
    "gynecology": ["gyno", "gynecologist", "pregnancy", "pregnant", "period", "maternity", "pelvic", "කාන්තා", "மகளிர்"],
    "general medicine": [
        "general medicine", "general physician", "primary care", "physician", "checkup", "check up",
        "fever", "cough", "cold", "flu", "gp", "general doctor", "stomach ache",
        "vomit", "vomiting", "nausea", "fatigue", "body pain", "weakness", "සාමාන්‍ය", "பொது"
    ]
}

def detect_emergency(text: str) -> Optional[Dict[str, str]]:
    t = text.lower()
    for kw in EMERGENCY_KEYWORDS_EN:
        if kw in t:
            return {
                "detected": True,
                "language": "en",
                "message": "EMERGENCY ALERT: Your message indicates symptoms that may require urgent medical care. Please contact the Sri Lanka National Ambulance Service immediately by dialing 1990 or proceed to the nearest hospital emergency trauma center."
            }
    for kw in EMERGENCY_KEYWORDS_SI:
        if kw in text:
            return {
                "detected": True,
                "language": "si",
                "message": "හදිසි අනතුරු ඇඟවීම: කරුණාකර වහාම 1990 ගිලන්රථ සේවය අමතන්න හෝ ළඟම ඇති රෝහලේ හදිසි ප්‍රතිකාර ඒකකයට (ETU) යන්න."
            }
    for kw in EMERGENCY_KEYWORDS_TA:
        if kw in text:
            return {
                "detected": True,
                "language": "ta",
                "message": "அவசர எச்சரிக்கை: தயவுசெய்து உடனடியாக 1990 அவசர ஆம்புலன்ஸ் சேவையை அழைக்கவும் அல்லது அருகிலுள்ள அவசர சிகிச்சைப் பிரிவுக்குச் செல்லவும்."
            }
    return None

def detect_language(text: str) -> str:
    # Sinhala unicode range: 0D80-0DFF
    if re.search(r'[\u0D80-\u0DFF]', text):
        return "si"
    # Tamil unicode range: 0B80-0BFF
    if re.search(r'[\u0B80-\u0BFF]', text):
        return "ta"
    return "en"

def parse_intent_and_entities(text: str) -> Dict[str, Any]:
    t = text.lower().strip()
    extracted: Dict[str, Any] = {}
    today = date.today()

    # 1. Reset / Cancel
    if any(k in t for k in ["cancel", "reset", "start over", "stop"]):
        extracted["action"] = "reset"
        return extracted

    # 2. Date parsing
    if "today" in t or "අද" in text or "இன்று" in text:
        extracted["date"] = today.isoformat()
    elif "tomorrow" in t or "හෙට" in text or "நாளை" in text:
        extracted["date"] = (today + timedelta(days=1)).isoformat()
    elif "day after tomorrow" in t or "අනිද්දා" in text:
        extracted["date"] = (today + timedelta(days=2)).isoformat()
    elif "in 2 days" in t:
        extracted["date"] = (today + timedelta(days=2)).isoformat()
    elif "in 3 days" in t:
        extracted["date"] = (today + timedelta(days=3)).isoformat()
    else:
        # Check ISO date pattern YYYY-MM-DD
        iso_match = re.search(r'\b(202\d-\d{2}-\d{2})\b', t)
        if iso_match:
            extracted["date"] = iso_match.group(1)

    # 3. Period parsing
    if "morning" in t or "උදේ" in text or "காலை" in text or re.search(r'\b(am|a\.m\.|morning)\b', t):
        extracted["period"] = "morning"
    elif "afternoon" in t or "දවල්" in text or "மதியம்" in text or re.search(r'\b(afternoon|midday|noon)\b', t):
        extracted["period"] = "afternoon"
    elif "evening" in t or "හවස" in text or "සවස" in text or "மாலை" in text or re.search(r'\b(pm|p\.m\.|evening|night)\b', t):
        extracted["period"] = "evening"

    # 4. Specialty matching
    for spec, keywords in SPECIALTY_MAP.items():
        if any(kw in t for kw in keywords):
            extracted["specialty"] = spec.title()
            break

    # 5. Budget extraction (e.g. "under 5000", "below 4000", "max 5000")
    budget_match = re.search(r'(?:under|below|less than|max|budget)\s*(?:lkr|rs\.?)?\s*(\d+)', t)
    if budget_match:
        extracted["max_budget"] = float(budget_match.group(1))

    # 6. Doctor detection
    doctors_db_hints = [
        ("doc-1", ["anura", "dr. anura", "bandara"]),
        ("doc-2", ["dilani", "dr. dilani", "senanayake"]),
        ("doc-3", ["rohan", "dr. rohan", "wickramasinghe"]),
        ("doc-4", ["priyantha", "dr. priyantha", "fernando"]),
        ("doc-5", ["fatima", "dr. fatima", "rizwan"]),
        ("doc-6", ["janaka", "dr. janaka", "perera"]),
        ("doc-7", ["sandhya", "dr. sandhya", "gunawardena"]),
        ("doc-8", ["chaminda", "dr. chaminda", "alwis"]),
        ("doc-9", ["nishantha", "dr. nishantha", "silva"]),
        ("doc-10", ["kanthi", "dr. kanthi"]),
        ("doc-11", ["mahesan", "dr. mahesan"]),
        ("doc-12", ["niluka", "dr. niluka"])
    ]
    for doc_id, aliases in doctors_db_hints:
        if any(a in t for a in aliases):
            extracted["doctor_id"] = doc_id
            break

    # 7. Slot ID or Time detection (e.g. "09:00", "09:30", "10:00", "10:30")
    slot_time_match = re.search(r'\b(0[89]|1[0-9]|20):([0-5][0-9])\b', t)
    if slot_time_match:
        extracted["slot_time"] = f"{slot_time_match.group(1)}:{slot_time_match.group(2)}"

    # Check direct slot id (e.g. "slot-doc-1-2026-11-28-1" or "slot-doc-8-2026-11-28-2")
    slot_id_match = re.search(r'\b(slot-[a-zA-Z0-9_-]+)\b', t)
    if slot_id_match:
        extracted["slot_id"] = slot_id_match.group(1)

    # 8. Who is it for
    if any(k in t for k in ["myself", "for me", "self", "own"]):
        extracted["booked_for"] = {"type": "self"}
    elif any(k in t for k in ["family", "mother", "father", "son", "daughter", "child", "wife", "husband"]):
        extracted["booked_for"] = {"type": "family", "consent": True}

    # 9. Quote acceptance
    if any(k in t for k in [
        "accept quote", "agree", "accept fee", "yes, i accept", "confirm fee",
        "accept the quote", "i accept the quote", "i accept", "yes, i accept the quote",
        "proceed to book", "proceed with booking", "yes proceed"
    ]):
        extracted["quote_acknowledged"] = True

    # 10. Confirmation / Approval
    if any(k in t for k in [
        "confirm booking", "confirm & book", "confirm and book", "approve booking",
        "yes, confirm", "yes", "confirm", "proceed", "approve", "book it"
    ]):
        extracted["approve"] = True

    # 11. Phone extraction
    phone_match = re.search(r'(\+?94\d{9}|07\d{8})', t)
    if phone_match:
        extracted["phone"] = phone_match.group(1)

    return extracted
