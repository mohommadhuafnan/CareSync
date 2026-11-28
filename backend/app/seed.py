import asyncio
import json
from datetime import datetime, timedelta, date, timezone
from app.database import (
    connect_to_mongo,
    close_mongo_connection,
    get_hospitals_collection,
    get_doctors_collection,
    get_specialties_collection,
    get_users_collection,
    get_slots_collection,
    get_appointments_collection,
    get_queues_collection,
    get_notifications_collection,
    get_announcements_collection,
    get_family_members_collection,
    get_audit_logs_collection,
    get_agent_runs_collection,
    get_collection
)
from app.security import get_password_hash

async def seed_database():
    print("Connecting to MongoDB Atlas for seeding...")
    await connect_to_mongo()
    
    users_col = get_users_collection()
    hospitals_col = get_hospitals_collection()
    doctors_col = get_doctors_collection()
    specialties_col = get_specialties_collection()
    slots_col = get_slots_collection()
    appts_col = get_appointments_collection()
    queues_col = get_queues_collection()
    notifs_col = get_notifications_collection()
    ann_col = get_announcements_collection()
    fam_col = get_family_members_collection()
    audit_col = get_audit_logs_collection()
    runs_col = get_agent_runs_collection()
    sessions_col = get_collection("doctor_sessions")

    print("Checking existing data...")
    # Clean old demo collections to ensure idempotent fresh seed
    await users_col.delete_many({"id": {"$regex": "^usr-"}})
    await hospitals_col.delete_many({"id": {"$regex": "^hosp-"}})
    await doctors_col.delete_many({"id": {"$regex": "^doc-"}})
    await slots_col.delete_many({"id": {"$regex": "^slot-"}})
    await appts_col.delete_many({"id": {"$regex": "^appt-"}})
    await queues_col.delete_many({})
    await notifs_col.delete_many({"id": {"$regex": "^notif-"}})
    await ann_col.delete_many({"id": {"$regex": "^ann-"}})
    await fam_col.delete_many({"id": {"$regex": "^fam-"}})
    await audit_col.delete_many({"id": {"$regex": "^aud-"}})
    await runs_col.delete_many({"id": {"$regex": "^run-"}})
    await sessions_col.delete_many({})
    await specialties_col.delete_many({})

    print("Seeding fresh demo data into MongoDB Atlas...")
    today = date.today()
    today_str = today.isoformat()
    tomo_str = (today + timedelta(days=1)).isoformat()
    day2_str = (today + timedelta(days=2)).isoformat()
    day3_str = (today + timedelta(days=3)).isoformat()
    yesterday_str = (today - timedelta(days=1)).isoformat()

    # 1. Hospitals (Colombo, Negombo, Kandy)
    hospitals = [
        {"id": "hosp-1", "name": "Asiri Central Hospital", "city": "Colombo", "address": "114 Norris Canal Rd, Colombo 10", "phone": "+94114665500"},
        {"id": "hosp-2", "name": "Nawaloka Hospital", "city": "Colombo", "address": "23 Deshamanya H K Dharmadasa Mw, Colombo 02", "phone": "+94115577111"},
        {"id": "hosp-3", "name": "Lanka Hospitals", "city": "Colombo", "address": "578 Elvitigala Mawatha, Colombo 05", "phone": "+94115430000"},
        {"id": "hosp-4", "name": "Hemas Hospital", "city": "Negombo", "address": "389 Negombo Rd, Wattala / Negombo", "phone": "+94117888888"},
        {"id": "hosp-5", "name": "Kandy Private Hospital", "city": "Kandy", "address": "Heerassagala Rd, Kandy", "phone": "+94812233445"}
    ]
    await hospitals_col.insert_many(hospitals)

    # 2. 8 Specialties
    specialties = [
        {"name": "Cardiology", "description": "Heart, cardiac circulation and blood pressure management"},
        {"name": "Dermatology", "description": "Skin, hair, nails, and allergic dermatology"},
        {"name": "Pediatrics", "description": "Infant, child and adolescent health and development"},
        {"name": "Orthopedics", "description": "Bones, joints, ligaments, tendons and musculoskeletal surgery"},
        {"name": "ENT", "description": "Ear, nose, throat and head and neck conditions"},
        {"name": "Neurology", "description": "Brain, spinal cord, nervous system and migraine care"},
        {"name": "Gynecology", "description": "Women's reproductive health, maternity and pelvic care"},
        {"name": "General Medicine", "description": "Comprehensive primary healthcare and chronic illness care"}
    ]
    await specialties_col.insert_many(specialties)

    # 3. 12 Doctors
    doctors = [
        {
            "id": "doc-1",
            "name": "Dr. Anura Bandara",
            "specialty": "Cardiology",
            "qualifications": ["MBBS (Colombo)", "MD (Cardiology)", "FRCP (UK)"],
            "hospital_id": "hosp-1",
            "fee": 3500.0,
            "rating": 4.9,
            "experience_years": 16,
            "languages": ["English", "Sinhala"],
            "bio": "Consultant Cardiologist with extensive expertise in interventional cardiology and cardiac care management.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-2",
            "name": "Dr. Dilani Senanayake",
            "specialty": "Pediatrics",
            "qualifications": ["MBBS", "DCH", "MD (Pediatrics)", "MRCPCH"],
            "hospital_id": "hosp-1",
            "fee": 2800.0,
            "rating": 4.8,
            "experience_years": 12,
            "languages": ["English", "Sinhala"],
            "bio": "Senior Consultant Pediatrician specializing in neonatal care and developmental pediatrics.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-3",
            "name": "Dr. Rohan Wickramasinghe",
            "specialty": "Neurology",
            "qualifications": ["MBBS", "MD (Neurology)", "FRCP"],
            "hospital_id": "hosp-2",
            "fee": 4000.0,
            "rating": 4.9,
            "experience_years": 20,
            "languages": ["English", "Sinhala", "Tamil"],
            "bio": "Leading Neurologist specializing in neuro-muscular disorders and headache management.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-4",
            "name": "Dr. Priyantha Fernando",
            "specialty": "Orthopedics",
            "qualifications": ["MBBS", "MS (Orthopedics)", "FRCS"],
            "hospital_id": "hosp-3",
            "fee": 3200.0,
            "rating": 4.7,
            "experience_years": 14,
            "languages": ["English", "Sinhala"],
            "bio": "Orthopedic and Arthroscopic Surgeon with focus on sports injuries and joint reconstruction.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-5",
            "name": "Dr. Fatima Rizwan",
            "specialty": "Dermatology",
            "qualifications": ["MBBS", "MD (Dermatology)", "Dip. Derm (Glasgow)"],
            "hospital_id": "hosp-4",
            "fee": 2500.0,
            "rating": 4.8,
            "experience_years": 9,
            "languages": ["English", "Tamil", "Sinhala"],
            "bio": "Specialist Dermatologist focusing on clinical dermatology, cosmetic care, and skin allergies.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-6",
            "name": "Dr. Janaka Perera",
            "specialty": "ENT",
            "qualifications": ["MBBS", "MS (ENT)", "DLO (London)"],
            "hospital_id": "hosp-1",
            "fee": 2200.0,
            "rating": 4.6,
            "experience_years": 11,
            "languages": ["English", "Sinhala"],
            "bio": "Consultant ENT Surgeon treating sinus disorders, hearing loss, and vocal pathology.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-7",
            "name": "Dr. Sandhya Gunawardena",
            "specialty": "Gynecology",
            "qualifications": ["MBBS", "MD (Obs & Gyn)", "FRCOG (UK)"],
            "hospital_id": "hosp-3",
            "fee": 4500.0,
            "rating": 4.9,
            "experience_years": 18,
            "languages": ["English", "Sinhala"],
            "bio": "Senior Consultant Obstetrician and Gynecologist with expertise in high-risk pregnancies.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-8",
            "name": "Dr. Chaminda Alwis",
            "specialty": "General Medicine",
            "qualifications": ["MBBS", "MD (Internal Medicine)"],
            "hospital_id": "hosp-4",
            "fee": 1500.0,
            "rating": 4.7,
            "experience_years": 8,
            "languages": ["English", "Sinhala"],
            "bio": "Consultant Physician dedicated to preventative healthcare and diabetes care.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-9",
            "name": "Dr. Nishantha Silva",
            "specialty": "Cardiology",
            "qualifications": ["MBBS", "MD (Cardiology)", "FCCM"],
            "hospital_id": "hosp-5",
            "fee": 3800.0,
            "rating": 4.8,
            "experience_years": 15,
            "languages": ["English", "Sinhala"],
            "bio": "Senior Consultant Cardiologist serving Central Province patients in echocardiography and arrhythmia.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-10",
            "name": "Dr. Kanthi De Silva",
            "specialty": "Pediatrics",
            "qualifications": ["MBBS", "MD (Pediatrics)"],
            "hospital_id": "hosp-2",
            "fee": 2600.0,
            "rating": 4.7,
            "experience_years": 10,
            "languages": ["English", "Sinhala"],
            "bio": "Consultant Pediatrician with focus on childhood asthma and pediatric infectious diseases.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-11",
            "name": "Dr. Mahesan Sivanathan",
            "specialty": "Orthopedics",
            "qualifications": ["MBBS", "FRCS (Orth)", "MS"],
            "hospital_id": "hosp-1",
            "fee": 3400.0,
            "rating": 4.9,
            "experience_years": 17,
            "languages": ["English", "Tamil", "Sinhala"],
            "bio": "Consultant Spine and Joint Surgeon providing robotic joint replacements.",
            "available_today": True,
            "active": True
        },
        {
            "id": "doc-12",
            "name": "Dr. Niluka Jayasinghe",
            "specialty": "Dermatology",
            "qualifications": ["MBBS", "MD (Dermatology)"],
            "hospital_id": "hosp-5",
            "fee": 2700.0,
            "rating": 4.8,
            "experience_years": 9,
            "languages": ["English", "Sinhala"],
            "bio": "Consultant Dermatologist in Kandy specializing in pediatric eczema and acne treatment.",
            "available_today": True,
            "active": True
        }
    ]
    await doctors_col.insert_many(doctors)

    # 4. Users (Demo Accounts: Demo@1234)
    demo_hash = get_password_hash("Demo@1234")
    now_iso = datetime.now(timezone.utc).isoformat()
    users = [
        {"id": "usr-patient", "name": "Kamal Perera", "email": "patient@demo.com", "password_hash": demo_hash, "role": "patient", "hospital_id": None, "doctor_id": None, "phone": "+94771234567", "disabled": False, "created_at": now_iso},
        {"id": "usr-doctor", "name": "Dr. Anura Bandara", "email": "doctor@demo.com", "password_hash": demo_hash, "role": "doctor", "hospital_id": "hosp-1", "doctor_id": "doc-1", "phone": "+94772345678", "disabled": False, "created_at": now_iso},
        {"id": "usr-hospital", "name": "Asiri Hospital Administrator", "email": "hospital@demo.com", "password_hash": demo_hash, "role": "hospital_admin", "hospital_id": "hosp-1", "doctor_id": None, "phone": "+94114665599", "disabled": False, "created_at": now_iso},
        {"id": "usr-super", "name": "Super Administrator", "email": "super@demo.com", "password_hash": demo_hash, "role": "super_admin", "hospital_id": None, "doctor_id": None, "phone": "+94110000000", "disabled": False, "created_at": now_iso},
        {"id": "usr-patient-2", "name": "Nimal Silva", "email": "nimal@example.com", "password_hash": demo_hash, "role": "patient", "hospital_id": None, "doctor_id": None, "phone": "+94773456789", "disabled": False, "created_at": now_iso},
        {"id": "usr-patient-3", "name": "Sunil Jayaweera", "email": "sunil@example.com", "password_hash": demo_hash, "role": "patient", "hospital_id": None, "doctor_id": None, "phone": "+94774567890", "disabled": False, "created_at": now_iso}
    ]
    await users_col.insert_many(users)

    # 5. Slots for today, tomorrow, day+2, day+3
    # Morning: 09:00 - 11:30 (30-min slots)
    # Afternoon: 14:00 - 16:00
    # Evening: 16:30 - 18:30
    slots_to_insert = []
    slot_times = [
        ("09:00", "09:30"), ("09:30", "10:00"), ("10:00", "10:30"), ("10:30", "11:00"),
        ("14:00", "14:30"), ("14:30", "15:00"), ("16:30", "17:00"), ("17:00", "17:30")
    ]

    dates = [today_str, tomo_str, day2_str, day3_str]

    for d_idx, date_val in enumerate(dates):
        for doc in doctors:
            doc_id = doc["id"]
            for s_idx, (st, en) in enumerate(slot_times):
                sid = f"slot-{doc_id}-{date_val}-{s_idx+1}"
                # For doc-1 today: first 3 slots are booked
                if doc_id == "doc-1" and date_val == today_str and s_idx < 3:
                    st_status = "booked"
                # Keep most other slots available so search queries always succeed
                elif (d_idx + s_idx) % 7 == 0 and not (doc_id == "doc-1" and date_val == tomo_str):
                    st_status = "booked"
                else:
                    st_status = "available"

                slots_to_insert.append({
                    "id": sid,
                    "doctor_id": doc_id,
                    "date": date_val,
                    "start": st,
                    "end": en,
                    "status": st_status,
                    "created_at": now_iso
                })

    await slots_col.insert_many(slots_to_insert)

    # 6. Appointments for today (including demo patient)
    doc1_slot1 = f"slot-doc-1-{today_str}-1"
    doc1_slot2 = f"slot-doc-1-{today_str}-2"
    doc1_slot3 = f"slot-doc-1-{today_str}-3"
    doc3_tomo_slot1 = f"slot-doc-3-{tomo_str}-1"

    appts = [
        # Appointment 1: patient-2 (in_consultation)
        {
            "id": "appt-today-1",
            "token_no": 1,
            "patient_id": "usr-patient-2",
            "patient_name": "Nimal Silva",
            "doctor": {"id": "doc-1", "name": "Dr. Anura Bandara", "specialty": "Cardiology"},
            "hospital": {"id": "hosp-1", "name": "Asiri Central Hospital"},
            "slot_id": doc1_slot1,
            "date": today_str,
            "start": "09:00",
            "end": "09:30",
            "status": "in_consultation",
            "fee": 3500.0,
            "booked_for": {"type": "self"},
            "queue": {"position": 1, "est_wait_min": 0},
            "queue_position": 1,
            "est_wait_min": 0,
            "delay_min": 0,
            "expected_time": "09:00",
            "created_at": now_iso
        },
        # Appointment 2: patient-3 (waiting)
        {
            "id": "appt-today-2",
            "token_no": 2,
            "patient_id": "usr-patient-3",
            "patient_name": "Sunil Jayaweera",
            "doctor": {"id": "doc-1", "name": "Dr. Anura Bandara", "specialty": "Cardiology"},
            "hospital": {"id": "hosp-1", "name": "Asiri Central Hospital"},
            "slot_id": doc1_slot2,
            "date": today_str,
            "start": "09:30",
            "end": "10:00",
            "status": "waiting",
            "fee": 3500.0,
            "booked_for": {"type": "self"},
            "queue": {"position": 1, "est_wait_min": 15},
            "queue_position": 1,
            "est_wait_min": 15,
            "delay_min": 0,
            "expected_time": "09:30",
            "created_at": now_iso
        },
        # Appointment 3: demo patient Kamal Perera (waiting)
        {
            "id": "appt-today-3",
            "token_no": 3,
            "patient_id": "usr-patient",
            "patient_name": "Kamal Perera",
            "doctor": {"id": "doc-1", "name": "Dr. Anura Bandara", "specialty": "Cardiology"},
            "hospital": {"id": "hosp-1", "name": "Asiri Central Hospital"},
            "slot_id": doc1_slot3,
            "date": today_str,
            "start": "10:00",
            "end": "10:30",
            "status": "waiting",
            "fee": 3500.0,
            "booked_for": {"type": "self"},
            "queue": {"position": 2, "est_wait_min": 30},
            "queue_position": 2,
            "est_wait_min": 30,
            "delay_min": 0,
            "expected_time": "10:00",
            "created_at": now_iso
        },
        # Past appointment for Kamal Perera (yesterday)
        {
            "id": "appt-past-1",
            "token_no": 5,
            "patient_id": "usr-patient",
            "patient_name": "Kamal Perera",
            "doctor": {"id": "doc-2", "name": "Dr. Dilani Senanayake", "specialty": "Pediatrics"},
            "hospital": {"id": "hosp-1", "name": "Asiri Central Hospital"},
            "slot_id": "slot-past-1",
            "date": yesterday_str,
            "start": "10:00",
            "end": "10:30",
            "status": "completed",
            "fee": 2800.0,
            "booked_for": {"type": "self"},
            "queue": {"position": 0, "est_wait_min": 0},
            "queue_position": 0,
            "est_wait_min": 0,
            "delay_min": 0,
            "expected_time": "10:00",
            "created_at": now_iso
        },
        # Upcoming appointment for Kamal Perera (tomorrow)
        {
            "id": "appt-tomo-1",
            "token_no": 1,
            "patient_id": "usr-patient",
            "patient_name": "Kamal Perera",
            "doctor": {"id": "doc-3", "name": "Dr. Rohan Wickramasinghe", "specialty": "Neurology"},
            "hospital": {"id": "hosp-2", "name": "Nawaloka Hospital"},
            "slot_id": doc3_tomo_slot1,
            "date": tomo_str,
            "start": "09:00",
            "end": "09:30",
            "status": "waiting",
            "fee": 4000.0,
            "booked_for": {"type": "family", "family_member_id": "fam-1"},
            "queue": {"position": 1, "est_wait_min": 0},
            "queue_position": 1,
            "est_wait_min": 0,
            "delay_min": 0,
            "expected_time": "09:00",
            "created_at": now_iso
        }
    ]
    await appts_col.insert_many(appts)

    # 7. Live Queue for doc-1 today
    await queues_col.insert_one({
        "doctor_id": "doc-1",
        "date": today_str,
        "current_token": 1,
        "in_consultation_id": "appt-today-1",
        "waiting_count": 2,
        "delay_minutes": 0,
        "avg_consult_minutes": 15.0,
        "updated_at": now_iso
    })

    # 8. Doctor Sessions
    await sessions_col.insert_one({
        "doctor_id": "doc-1",
        "state": "active",
        "delay_minutes": 0,
        "delay_reason": None,
        "updated_at": now_iso
    })

    # 9. Family members
    await fam_col.insert_many([
        {"id": "fam-1", "patient_id": "usr-patient", "name": "Sunethra Perera", "relation": "Mother", "dob": "1960-04-12"},
        {"id": "fam-2", "patient_id": "usr-patient", "name": "Dineth Perera", "relation": "Son", "dob": "2015-08-20"}
    ])

    # 10. Notifications
    await notifs_col.insert_many([
        {
            "id": "notif-1",
            "user_id": "usr-patient",
            "title": "Appointment Confirmed",
            "message": "Your appointment with Dr. Anura Bandara is confirmed for today at 10:00 AM (Token #3).",
            "type": "notification",
            "is_read": False,
            "payload": {"appointment_id": "appt-today-3", "doctor_id": "doc-1"},
            "created_at": now_iso
        },
        {
            "id": "notif-2",
            "user_id": "usr-doctor",
            "title": "Clinic Session Active",
            "message": "Today's clinic session is active. 3 patients rostered (1 in consultation, 2 waiting).",
            "type": "queue_update",
            "is_read": False,
            "payload": {"today_total": 3, "waiting": 2},
            "created_at": now_iso
        }
    ])

    # 11. Announcements
    await ann_col.insert_many([
        {
            "id": "ann-1",
            "hospital_id": "hosp-1",
            "title": "Flu Vaccination Clinic Open",
            "message": "Annual seasonal flu vaccinations are now available at the outpatient clinic on Level 2.",
            "audience": "all",
            "created_at": now_iso
        },
        {
            "id": "ann-2",
            "hospital_id": "hosp-1",
            "title": "OPD Counter 4 Upgrade",
            "message": "OPD Counter 4 is upgraded for faster electronic queuing and automated billing.",
            "audience": "patient",
            "created_at": now_iso
        }
    ])

    # 12. Audit logs & Agent runs
    await audit_col.insert_many([
        {"id": "aud-1", "actor": "super@demo.com", "action": "SYSTEM_INIT", "details": "Database initialized with baseline demo datasets", "timestamp": now_iso},
        {"id": "aud-2", "actor": "hospital@demo.com", "action": "SCHEDULE_PUBLISH", "details": "Generated daily slot schedules for Cardiology & Pediatrics", "timestamp": now_iso}
    ])

    await runs_col.insert_many([
        {"id": "run-1", "conversation_id": "conv-demo-1", "user_id": "usr-patient", "agent": "TriageAgent", "tool": "symptom_analyzer", "status": "success", "ms": 240, "created_at": now_iso},
        {"id": "run-2", "conversation_id": "conv-demo-1", "user_id": "usr-patient", "agent": "BookingAgent", "tool": "slot_finder", "status": "success", "ms": 185, "created_at": now_iso}
    ])

    print("Seeding completed successfully!")
    await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(seed_database())
