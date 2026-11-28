import json
import uuid
from datetime import datetime, timedelta, date
from app.database import get_db, init_db
from app.auth import get_password_hash

def seed_database():
    init_db()
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Check if already seeded
        cursor.execute("SELECT COUNT(*) as count FROM users")
        if cursor.fetchone()["count"] > 0:
            print("Database already contains data, skipping seed.")
            return

        print("Seeding fresh demo data...")
        now = datetime.now()
        today_str = date.today().isoformat()
        tomorrow_str = (date.today() + timedelta(days=1)).isoformat()
        yesterday_str = (date.today() - timedelta(days=1)).isoformat()

        # 1. Hospitals
        hospitals_data = [
            ("hosp-1", "Asiri Central Hospital", "Colombo", "114 Norris Canal Rd, Colombo 10", "+94114665500"),
            ("hosp-2", "Nawaloka Hospital", "Colombo", "23 Deshamanya H K Dharmadasa Mw, Colombo 02", "+94115577111"),
            ("hosp-3", "Lanka Hospitals", "Colombo", "578 Elvitigala Mawatha, Colombo 05", "+94115430000"),
            ("hosp-4", "Hemas Hospital", "Wattala", "389 Negombo Rd, Wattala", "+94117888888"),
            ("hosp-5", "Kandy Private Hospital", "Kandy", "Heerassagala Rd, Kandy", "+94812233445")
        ]
        for hid, name, city, addr, ph in hospitals_data:
            cursor.execute(
                "INSERT INTO hospitals (id, name, city, address, phone) VALUES (?, ?, ?, ?, ?)",
                (hid, name, city, addr, ph)
            )

        # 2. Doctors
        doctors_data = [
            (
                "doc-1",
                "Dr. Anura Bandara",
                "Cardiology",
                json.dumps(["MBBS (Colombo)", "MD (Cardiology)", "FRCP (UK)"]),
                "hosp-1",
                3500.0,
                4.9,
                16,
                json.dumps(["English", "Sinhala"]),
                "Consultant Cardiologist with extensive expertise in interventional cardiology and cardiac care management.",
                1,
                1
            ),
            (
                "doc-2",
                "Dr. Dilani Senanayake",
                "Pediatrics",
                json.dumps(["MBBS", "DCH", "MD (Pediatrics)", "MRCPCH"]),
                "hosp-1",
                2800.0,
                4.8,
                12,
                json.dumps(["English", "Sinhala"]),
                "Senior Consultant Pediatrician specializing in neonatal care and developmental pediatrics.",
                1,
                1
            ),
            (
                "doc-3",
                "Dr. Rohan Wickramasinghe",
                "Neurology",
                json.dumps(["MBBS", "MD (Neurology)", "FRCP"]),
                "hosp-2",
                4000.0,
                4.9,
                20,
                json.dumps(["English", "Sinhala", "Tamil"]),
                "Leading Neurologist specializing in neuro-muscular disorders and headache management.",
                1,
                1
            ),
            (
                "doc-4",
                "Dr. Priyantha Fernando",
                "Orthopedics",
                json.dumps(["MBBS", "MS (Orthopedics)", "FRCS"]),
                "hosp-3",
                3200.0,
                4.7,
                14,
                json.dumps(["English", "Sinhala"]),
                "Orthopedic and Arthroscopic Surgeon with focus on sports injuries and joint reconstruction.",
                1,
                1
            ),
            (
                "doc-5",
                "Dr. Fatima Rizwan",
                "Dermatology",
                json.dumps(["MBBS", "MD (Dermatology)", "Dip. Derm (Glasgow)"]),
                "hosp-4",
                2500.0,
                4.8,
                9,
                json.dumps(["English", "Tamil", "Sinhala"]),
                "Specialist Dermatologist focusing on clinical dermatology, cosmetic care, and skin allergies.",
                1,
                1
            )
        ]
        for doc in doctors_data:
            cursor.execute(
                """INSERT INTO doctors 
                (id, name, specialty, qualifications, hospital_id, fee, rating, experience_years, languages, bio, available_today, active) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                doc
            )

        # 3. Users (Demo Accounts)
        demo_pwd_hash = get_password_hash("Demo@1234")
        
        users_data = [
            ("usr-patient", "Kamal Perera", "patient@demo.com", demo_pwd_hash, "patient", None, None, "+94771234567"),
            ("usr-doctor", "Dr. Anura Bandara", "doctor@demo.com", demo_pwd_hash, "doctor", "hosp-1", "doc-1", "+94772345678"),
            ("usr-hospital", "Asiri Hospital Administrator", "hospital@demo.com", demo_pwd_hash, "hospital_admin", "hosp-1", None, "+94114665599"),
            ("usr-super", "Super Administrator", "super@demo.com", demo_pwd_hash, "super_admin", None, None, "+94110000000"),
            ("usr-patient-2", "Nimal Silva", "nimal@example.com", demo_pwd_hash, "patient", None, None, "+94773456789"),
            ("usr-patient-3", "Sunil Jayaweera", "sunil@example.com", demo_pwd_hash, "patient", None, None, "+94774567890")
        ]
        for u in users_data:
            cursor.execute(
                """INSERT INTO users 
                (id, name, email, password_hash, role, hospital_id, doctor_id, phone, disabled) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)""",
                u
            )

        # 4. Slots for doc-1 (today & tomorrow)
        times = [
            ("09:00", "09:15"), ("09:15", "09:30"), ("09:30", "09:45"), ("09:45", "10:00"),
            ("10:00", "10:15"), ("10:15", "10:30"), ("10:30", "10:45"), ("10:45", "11:00"),
            ("16:00", "16:15"), ("16:15", "16:30"), ("16:30", "16:45"), ("16:45", "17:00")
        ]
        
        # Today slots for doc-1
        today_slot_ids = []
        for i, (st, en) in enumerate(times):
            sid = f"slot-doc1-today-{i+1}"
            today_slot_ids.append(sid)
            status = "booked" if i < 3 else "available"
            cursor.execute(
                "INSERT INTO slots (id, doctor_id, date, start, end, status) VALUES (?, ?, ?, ?, ?, ?)",
                (sid, "doc-1", today_str, st, en, status)
            )

        # Tomorrow slots for doc-1
        for i, (st, en) in enumerate(times):
            sid = f"slot-doc1-tomo-{i+1}"
            cursor.execute(
                "INSERT INTO slots (id, doctor_id, date, start, end, status) VALUES (?, ?, ?, ?, ?, ?)",
                (sid, "doc-1", tomorrow_str, st, en, "available")
            )

        # Slots for doc-2, doc-3, doc-4, doc-5
        for doc_id in ["doc-2", "doc-3", "doc-4", "doc-5"]:
            for i, (st, en) in enumerate(times[:6]):
                sid = f"slot-{doc_id}-today-{i+1}"
                cursor.execute(
                    "INSERT INTO slots (id, doctor_id, date, start, end, status) VALUES (?, ?, ?, ?, ?, ?)",
                    (sid, doc_id, today_str, st, en, "available")
                )

        # 5. Appointments for today (including demo patient)
        # Appointment 1: patient-2 (in_consultation)
        cursor.execute("""
            INSERT INTO appointments 
            (id, token_no, patient_id, patient_name, doctor_id, hospital_id, slot_id, date, start, end, status, fee, booked_for, queue_position, est_wait_min, delay_min)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "appt-today-1", 1, "usr-patient-2", "Nimal Silva", "doc-1", "hosp-1", today_slot_ids[0],
            today_str, "09:00", "09:15", "in_consultation", 3500.0, json.dumps({"type": "self"}), 1, 0, 0
        ))

        # Appointment 2: patient-3 (waiting)
        cursor.execute("""
            INSERT INTO appointments 
            (id, token_no, patient_id, patient_name, doctor_id, hospital_id, slot_id, date, start, end, status, fee, booked_for, queue_position, est_wait_min, delay_min)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "appt-today-2", 2, "usr-patient-3", "Sunil Jayaweera", "doc-1", "hosp-1", today_slot_ids[1],
            today_str, "09:15", "09:30", "waiting", 3500.0, json.dumps({"type": "self"}), 2, 15, 0
        ))

        # Appointment 3: demo patient Kamal Perera (waiting)
        cursor.execute("""
            INSERT INTO appointments 
            (id, token_no, patient_id, patient_name, doctor_id, hospital_id, slot_id, date, start, end, status, fee, booked_for, queue_position, est_wait_min, delay_min)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "appt-today-3", 3, "usr-patient", "Kamal Perera", "doc-1", "hosp-1", today_slot_ids[2],
            today_str, "09:30", "09:45", "waiting", 3500.0, json.dumps({"type": "self"}), 3, 30, 0
        ))

        # Past appointment for Kamal Perera
        cursor.execute("""
            INSERT INTO appointments 
            (id, token_no, patient_id, patient_name, doctor_id, hospital_id, slot_id, date, start, end, status, fee, booked_for, queue_position, est_wait_min, delay_min)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "appt-past-1", 5, "usr-patient", "Kamal Perera", "doc-2", "hosp-1", "slot-past-1",
            yesterday_str, "10:00", "10:15", "completed", 2800.0, json.dumps({"type": "self"}), 0, 0, 0
        ))

        # Upcoming appointment for Kamal Perera tomorrow
        cursor.execute("""
            INSERT INTO appointments 
            (id, token_no, patient_id, patient_name, doctor_id, hospital_id, slot_id, date, start, end, status, fee, booked_for, queue_position, est_wait_min, delay_min)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "appt-tomo-1", 1, "usr-patient", "Kamal Perera", "doc-3", "hosp-2", "slot-doc3-tomo-1",
            tomorrow_str, "11:00", "11:15", "waiting", 4000.0, json.dumps({"type": "family", "family_member_id": "fam-1"}), 1, 0, 0
        ))

        # 6. Family members for demo patient
        cursor.execute("""
            INSERT INTO family_members (id, patient_id, name, relation, dob)
            VALUES (?, ?, ?, ?, ?)
        """, ("fam-1", "usr-patient", "Sunethra Perera", "Mother", "1960-04-12"))
        cursor.execute("""
            INSERT INTO family_members (id, patient_id, name, relation, dob)
            VALUES (?, ?, ?, ?, ?)
        """, ("fam-2", "usr-patient", "Dineth Perera", "Son", "2015-08-20"))

        # 7. Notifications
        cursor.execute("""
            INSERT INTO notifications (id, user_id, title, message, type, is_read, payload)
            VALUES (?, ?, ?, ?, ?, 0, ?)
        """, (
            "notif-1", "usr-patient", "Appointment Confirmed",
            "Your appointment with Dr. Anura Bandara is confirmed for today at 09:30 AM (Token #3).",
            "notification", json.dumps({"appointment_id": "appt-today-3", "doctor_id": "doc-1"})
        ))
        cursor.execute("""
            INSERT INTO notifications (id, user_id, title, message, type, is_read, payload)
            VALUES (?, ?, ?, ?, ?, 0, ?)
        """, (
            "notif-2", "usr-doctor", "Session Started",
            "Today's consultation clinic is ready. 3 patients waiting in queue.",
            "queue_update", json.dumps({"today_total": 3})
        ))

        # 8. Doctor session state
        cursor.execute("""
            INSERT INTO doctor_sessions (doctor_id, state, delay_minutes, delay_reason)
            VALUES (?, 'active', 0, NULL)
        """, ("doc-1",))

        # 9. Hospital Announcements
        cursor.execute("""
            INSERT INTO announcements (id, hospital_id, title, message, audience)
            VALUES (?, ?, ?, ?, ?)
        """, (
            "ann-1", "hosp-1", "Flu Vaccination Clinic Open",
            "Annual seasonal flu vaccinations are now available at the outpatient clinic on Level 2.",
            "all"
        ))
        cursor.execute("""
            INSERT INTO announcements (id, hospital_id, title, message, audience)
            VALUES (?, ?, ?, ?, ?)
        """, (
            "ann-2", "hosp-1", "OPD Counter 4 Upgrade",
            "OPD Counter 4 is upgraded for faster electronic queuing and payment processing.",
            "patient"
        ))

        # 10. Audit logs
        cursor.execute("""
            INSERT INTO audit_logs (id, actor, action, details)
            VALUES (?, ?, ?, ?)
        """, ("aud-1", "super@demo.com", "SYSTEM_INIT", "Database initialized with baseline demo datasets"))
        cursor.execute("""
            INSERT INTO audit_logs (id, actor, action, details)
            VALUES (?, ?, ?, ?)
        """, ("aud-2", "hospital@demo.com", "SCHEDULE_PUBLISH", "Generated daily slot schedules for Cardiology & Pediatrics"))

        # 11. Agent runs
        cursor.execute("""
            INSERT INTO agent_runs (id, conversation_id, user_id, agent, tool, status, ms)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, ("run-1", "conv-demo-1", "usr-patient", "TriageAgent", "symptom_analyzer", "success", 240))
        cursor.execute("""
            INSERT INTO agent_runs (id, conversation_id, user_id, agent, tool, status, ms)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, ("run-2", "conv-demo-1", "usr-patient", "BookingAgent", "slot_finder", "success", 185))

        print("Seeding completed successfully!")

if __name__ == "__main__":
    seed_database()
