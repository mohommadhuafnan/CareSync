import sys
import os
import io
from fastapi.testclient import TestClient

# Ensure backend directory is in python path
sys.path.insert(0, os.path.dirname(__file__))

from app.main import app
from app.seed import seed_database

client = TestClient(app)

def run_tests():
    print("=" * 60)
    print("CareSync AI - Comprehensive API Contract Verification")
    print("=" * 60)
    
    # Ensure fresh seed
    seed_database()

    # 1. AUTH DEMO ACCOUNTS
    print("\n[1] Testing Demo Accounts Login (password: Demo@1234)...")
    roles = [
        ("patient@demo.com", "patient"),
        ("doctor@demo.com", "doctor"),
        ("hospital@demo.com", "hospital_admin"),
        ("super@demo.com", "super_admin")
    ]
    tokens = {}
    for email, role in roles:
        res = client.post("/api/auth/login", json={"email": email, "password": "Demo@1234"})
        assert res.status_code == 200, f"Login failed for {email}: {res.text}"
        data = res.json()
        assert "token" in data
        assert data["user"]["role"] == role
        tokens[role] = data["token"]
        print(f"  OK: {email} ({role}) -> logged in successfully, id={data['user']['id']}")

    # Check /auth/me for each
    for role, tok in tokens.items():
        res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {tok}"})
        assert res.status_code == 200
        assert res.json()["role"] == role

    import uuid
    # Test /auth/register
    reg_email = f"newpatient_{uuid.uuid4().hex[:6]}@test.com"
    res = client.post("/api/auth/register", json={
        "name": "Jane Doe",
        "email": reg_email,
        "password": "Password123!",
        "phone": "+94779998888"
    })
    assert res.status_code == 200
    assert res.json()["user"]["email"] == reg_email
    print("  OK: POST /auth/register successful")

    patient_token = tokens["patient"]
    doctor_token = tokens["doctor"]
    admin_token = tokens["hospital_admin"]
    super_token = tokens["super_admin"]

    # 2. PUBLIC ENDPOINTS
    print("\n[2] Testing Public Endpoints...")
    res = client.get("/api/hospitals")
    assert res.status_code == 200
    hospitals = res.json()
    assert len(hospitals) >= 5
    print(f"  OK: GET /api/hospitals returned {len(hospitals)} hospitals")

    res = client.get("/api/specialties")
    assert res.status_code == 200
    specialties = res.json()
    assert "Cardiology" in specialties
    print(f"  OK: GET /api/specialties -> {specialties}")

    res = client.get("/api/doctors?specialty=Cardiology")
    assert res.status_code == 200
    doctors = res.json()
    assert len(doctors) >= 1
    doc1 = doctors[0]
    print(f"  OK: GET /api/doctors?specialty=Cardiology -> found {doc1['name']}, fee: {doc1['fee']} LKR")

    res = client.get(f"/api/doctors/{doc1['id']}")
    assert res.status_code == 200
    doc_detail = res.json()
    assert doc_detail["id"] == doc1["id"]
    assert "hospital" in doc_detail
    assert "qualifications" in doc_detail
    assert isinstance(doc_detail["qualifications"], list)
    print(f"  OK: GET /api/doctors/{doc1['id']} -> details verified")

    res = client.get(f"/api/doctors/{doc1['id']}/slots")
    assert res.status_code == 200
    slots = res.json()
    assert len(slots) > 0
    available_slot = next((s for s in slots if s["status"] == "available"), None)
    print(f"  OK: GET /api/doctors/{doc1['id']}/slots -> {len(slots)} slots found")

    # 3. PATIENT ENDPOINTS
    print("\n[3] Testing Patient Endpoints...")
    # Quotations
    res = client.post("/api/quotations", json={"doctor_id": doc1["id"]}, headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    quote = res.json()
    assert quote["currency"] == "LKR"
    assert quote["total_known"] > 0
    assert len(quote["items"]) >= 3
    print(f"  OK: POST /api/quotations -> total_known: {quote['total_known']} {quote['currency']}")

    # Book Appointment
    if available_slot:
        res = client.post("/api/appointments", json={
            "doctor_id": doc1["id"],
            "slot_id": available_slot["id"],
            "booked_for": {"type": "self"},
            "consent": True
        }, headers={"Authorization": f"Bearer {patient_token}"})
        assert res.status_code == 200
        new_appt = res.json()
        assert "token_no" in new_appt
        assert "queue" in new_appt
        new_appt_id = new_appt["id"]
        print(f"  OK: POST /api/appointments -> Booked appointment {new_appt_id}, Token #{new_appt['token_no']}")
    else:
        new_appt_id = "appt-today-3"

    # Get My Appointments
    res = client.get("/api/appointments/me?scope=today", headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    my_appts = res.json()
    assert len(my_appts) >= 1
    print(f"  OK: GET /api/appointments/me?scope=today -> {len(my_appts)} appointments")

    # Queue status
    res = client.get(f"/api/appointments/{new_appt_id}/queue", headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    queue_stat = res.json()
    assert "token_no" in queue_stat
    assert "est_wait_min" in queue_stat
    print(f"  OK: GET /api/appointments/{new_appt_id}/queue -> token: {queue_stat['token_no']}, wait: {queue_stat['est_wait_min']} min")

    # Waiting list
    res = client.post("/api/waiting-list", json={"doctor_id": doc1["id"], "date": "2026-11-28"}, headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    assert res.json()["status"] == "waiting"
    print("  OK: POST /api/waiting-list successful")

    # Family members
    res = client.get("/api/family-members", headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    assert len(res.json()) >= 1
    res = client.post("/api/family-members", json={"name": "Kasun Perera", "relation": "Brother", "dob": "1995-02-14"}, headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    print("  OK: GET/POST /api/family-members successful")

    # Notifications
    res = client.get("/api/notifications/me", headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    notifs = res.json()
    assert len(notifs) >= 1
    res = client.patch(f"/api/notifications/{notifs[0]['id']}/read", headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    print("  OK: GET/PATCH /api/notifications successful")

    # 4. DOCTOR ENDPOINTS
    print("\n[4] Testing Doctor Endpoints...")
    res = client.get("/api/doctor/today", headers={"Authorization": f"Bearer {doctor_token}"})
    assert res.status_code == 200
    doc_today = res.json()
    print(f"  OK: GET /api/doctor/today -> {len(doc_today)} appointments today")

    if doc_today:
        first_appt_id = doc_today[0]["id"]
        res = client.patch(f"/api/doctor/appointments/{first_appt_id}/start", headers={"Authorization": f"Bearer {doctor_token}"})
        assert res.status_code == 200
        assert res.json()["status"] == "in_consultation"
        print(f"  OK: PATCH /api/doctor/appointments/{first_appt_id}/start -> status: in_consultation")

        res = client.patch(f"/api/doctor/appointments/{first_appt_id}/complete", headers={"Authorization": f"Bearer {doctor_token}"})
        assert res.status_code == 200
        assert res.json()["status"] == "completed"
        print(f"  OK: PATCH /api/doctor/appointments/{first_appt_id}/complete -> status: completed")

    res = client.patch("/api/doctor/session", json={"state": "paused"}, headers={"Authorization": f"Bearer {doctor_token}"})
    assert res.status_code == 200
    assert res.json()["session_state"] == "paused"
    print("  OK: PATCH /api/doctor/session -> paused")

    res = client.post("/api/doctor/delay", json={"minutes": 15, "reason": "Emergency OT in progress"}, headers={"Authorization": f"Bearer {doctor_token}"})
    assert res.status_code == 200
    assert res.json()["delay_minutes"] == 15
    print("  OK: POST /api/doctor/delay -> 15 min broadcasted")

    res = client.patch("/api/doctor/availability", json={"available": True}, headers={"Authorization": f"Bearer {doctor_token}"})
    assert res.status_code == 200
    print("  OK: PATCH /api/doctor/availability -> available: True")

    res = client.get("/api/doctor/stats", headers={"Authorization": f"Bearer {doctor_token}"})
    assert res.status_code == 200
    stats = res.json()
    assert "today_total" in stats
    assert "weekly" in stats
    print(f"  OK: GET /api/doctor/stats -> today: {stats['today_total']}, completed: {stats['completed']}")

    # 5. HOSPITAL ADMIN ENDPOINTS
    print("\n[5] Testing Hospital Admin Endpoints...")
    res = client.get("/api/admin/dashboard", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    dash = res.json()
    assert "today_appointments" in dash
    assert "congestion" in dash
    assert "hourly_load" in dash
    print(f"  OK: GET /api/admin/dashboard -> appointments: {dash['today_appointments']}, congestion: {dash['congestion']}")

    res = client.get("/api/admin/doctors", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    admin_docs = res.json()
    print(f"  OK: GET /api/admin/doctors -> {len(admin_docs)} doctors")

    # Add new doctor
    res = client.post("/api/admin/doctors", json={
        "name": "Dr. Saman Kumara",
        "specialty": "General Medicine",
        "qualifications": ["MBBS", "MD"],
        "fee": 2000.0,
        "experience_years": 8,
        "languages": ["English", "Sinhala"]
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    new_doc = res.json()
    print(f"  OK: POST /api/admin/doctors -> added {new_doc['name']}")

    # Create schedule
    res = client.post("/api/admin/schedules", json={
        "doctor_id": new_doc["id"],
        "date": "2026-11-29",
        "start": "09:00",
        "end": "11:00",
        "slot_minutes": 15
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    assert res.json()["slots_created"] == 8
    print("  OK: POST /api/admin/schedules -> 8 slots created")

    res = client.get("/api/admin/queue", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    print(f"  OK: GET /api/admin/queue -> live queues for {len(res.json())} doctors")

    res = client.get("/api/admin/insights", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    insights = res.json()
    assert "insights" in insights
    print(f"  OK: GET /api/admin/insights -> {len(insights['insights'])} insights, generated by {insights['generated_by']}")

    res = client.get("/api/admin/announcements", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    print(f"  OK: GET /api/admin/announcements -> {len(res.json())} announcements")

    # 6. SUPER ADMIN ENDPOINTS
    print("\n[6] Testing Super Admin Endpoints...")
    res = client.get("/api/super/stats", headers={"Authorization": f"Bearer {super_token}"})
    assert res.status_code == 200
    super_stats = res.json()
    assert super_stats["total_hospitals"] >= 5
    print(f"  OK: GET /api/super/stats -> hospitals: {super_stats['total_hospitals']}, revenue: {super_stats['revenue_lkr']} LKR")

    res = client.get("/api/super/hospitals", headers={"Authorization": f"Bearer {super_token}"})
    assert res.status_code == 200
    print(f"  OK: GET /api/super/hospitals -> {len(res.json())} hospitals")

    res = client.get("/api/super/users", headers={"Authorization": f"Bearer {super_token}"})
    assert res.status_code == 200
    print(f"  OK: GET /api/super/users -> {len(res.json())} registered users")

    res = client.get("/api/super/audit-logs", headers={"Authorization": f"Bearer {super_token}"})
    assert res.status_code == 200
    print(f"  OK: GET /api/super/audit-logs -> {len(res.json())} audit logs")

    res = client.get("/api/super/agent-runs", headers={"Authorization": f"Bearer {super_token}"})
    assert res.status_code == 200
    print(f"  OK: GET /api/super/agent-runs -> {len(res.json())} agent traces")

    # 7. AI AGENT ENDPOINTS
    print("\n[7] Testing AI Endpoints...")
    res = client.post("/api/ai/chat", json={
        "message": "I've been having sudden chest pain and palpitations this morning.",
        "language": "en"
    }, headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    ai_res = res.json()
    assert "reply" in ai_res
    assert len(ai_res["agent_trace"]) >= 2
    assert len(ai_res["cards"]) >= 1
    assert ai_res["pending_action"] is not None
    print(f"  OK: POST /api/ai/chat (English Chest Pain) -> Reply: {ai_res['reply'][:60]}...")
    print(f"      Traces: {[t['agent'] + ':' + str(t['tool']) for t in ai_res['agent_trace']]}")
    print(f"      Cards: {[c['type'] for c in ai_res['cards']]}")
    print(f"      Pending Action: {ai_res['pending_action']['summary']}")

    # Confirm action
    act_id = ai_res["pending_action"]["action_id"]
    res = client.post("/api/ai/confirm", json={"action_id": act_id, "approve": True}, headers={"Authorization": f"Bearer {patient_token}"})
    assert res.status_code == 200
    assert res.json()["status"] == "confirmed"
    print(f"  OK: POST /api/ai/confirm -> Confirmed booking for action {act_id}")

    # Sinhala test
    res = client.post("/api/ai/chat", json={
        "message": "මගේ පපුවේ වේදනාවක් තියෙනවා",
        "language": "si"
    })
    assert res.status_code == 200
    print(f"  OK: POST /api/ai/chat (Sinhala) -> {res.json()['reply'][:60]}...")

    # Upload test
    test_file = io.BytesIO(b"Sample ECG report content with sinus rhythm data")
    res = client.post(
        "/api/ai/upload",
        files={"file": ("ecg_patient_scan.pdf", test_file, "application/pdf")}
    )
    assert res.status_code == 200
    upload_res = res.json()
    assert upload_res["suggested_specialty"] == "Cardiology"
    print(f"  OK: POST /api/ai/upload -> Suggested: {upload_res['suggested_specialty']}, Urgency: {upload_res['urgency_note']}")

    # 8. WEBSOCKET REALTIME
    print("\n[8] Testing WebSocket Connection...")
    with client.websocket_connect(f"/ws?token={patient_token}") as websocket:
        websocket.send_text('{"type": "ping"}')
        data = websocket.receive_text()
        assert "ack" in data
        print("  OK: WS /ws?token=<JWT> connected and received acknowledgement")

    print("\n" + "=" * 60)
    print("ALL API CONTRACT ENDPOINTS & VERIFICATIONS PASSED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
