import asyncio
import httpx
from datetime import date
from app.main import app
from app.database import connect_to_mongo, close_mongo_connection, get_slots_collection, get_appointments_collection

async def run_b6_b7_verification():
    print("=" * 70)
    print("CareSync AI - Milestone B6 & B7 Verification (Doctor, Admin, Super, Family)")
    print("=" * 70)
    
    await connect_to_mongo()
    
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # =====================================================================
        # 1. DOCTOR PORTAL TESTS (doctor@demo.com)
        # =====================================================================
        print("\n--- [1] DOCTOR PORTAL TESTS ---")
        res = await client.post("/api/auth/login", json={"email": "doctor@demo.com", "password": "Demo@1234"})
        assert res.status_code == 200, f"Doctor login failed: {res.text}"
        doc_token = res.json()["token"]
        doc_headers = {"Authorization": f"Bearer {doc_token}"}
        print("  -> Doctor logged in successfully.")

        # 1.1 GET /api/doctor/today
        res = await client.get("/api/doctor/today", headers=doc_headers)
        assert res.status_code == 200
        today_data = res.json()
        print(f"  -> GET /api/doctor/today: {len(today_data)} appointments found for today")

        # Start and complete consultation if an appointment exists
        if len(today_data) > 0:
            target_appt_id = today_data[0]["id"]
            res = await client.post(f"/api/doctor/appointments/{target_appt_id}/start", headers=doc_headers)
            assert res.status_code == 200
            print(f"  -> Start consultation on {target_appt_id}: OK")
            res = await client.post(f"/api/doctor/appointments/{target_appt_id}/complete", headers=doc_headers)
            assert res.status_code == 200
            print(f"  -> Complete consultation on {target_appt_id}: OK")

        # 1.2 PATCH /api/doctor/session (pause / resume per API_CONTRACT)
        res = await client.patch("/api/doctor/session", json={"state": "paused"}, headers=doc_headers)
        assert res.status_code == 200
        print("  -> PATCH /api/doctor/session (paused): OK")
        res = await client.patch("/api/doctor/session", json={"state": "active"}, headers=doc_headers)
        assert res.status_code == 200
        print("  -> PATCH /api/doctor/session (active): OK")

        # 1.3 POST /api/doctor/delay
        res = await client.post("/api/doctor/delay", json={"minutes": 15, "reason": "Emergency surgery delay"}, headers=doc_headers)
        assert res.status_code == 200
        delay_res = res.json()
        del_msg = delay_res.get("message", f"Delay of {delay_res.get('delay_minutes')} min recorded")
        aff_cnt = delay_res.get("affected_count", 0)
        print(f"  -> POST /api/doctor/delay: {del_msg} (patients affected: {aff_cnt})")

        # 1.4 GET /api/doctor/stats
        res = await client.get("/api/doctor/stats", headers=doc_headers)
        assert res.status_code == 200
        stats = res.json()
        print(f"  -> GET /api/doctor/stats: total={stats['today_total']}, completed={stats['completed']}, waiting={stats['waiting']}, weekly_days={len(stats['weekly'])}")

        # 1.5 PATCH /api/doctor/availability
        res = await client.patch("/api/doctor/availability", json={"available": True}, headers=doc_headers)
        assert res.status_code == 200
        print(f"  -> PATCH /api/doctor/availability: {res.json().get('message', 'OK')}")

        # =====================================================================
        # 2. HOSPITAL ADMIN TESTS (hospital@demo.com)
        # =====================================================================
        print("\n--- [2] HOSPITAL ADMIN TESTS ---")
        res = await client.post("/api/auth/login", json={"email": "hospital@demo.com", "password": "Demo@1234"})
        assert res.status_code == 200, f"Hospital admin login failed: {res.text}"
        hosp_token = res.json()["token"]
        hosp_headers = {"Authorization": f"Bearer {hosp_token}"}
        print("  -> Hospital Admin logged in successfully.")

        # 2.1 GET /api/admin/dashboard
        res = await client.get("/api/admin/dashboard", headers=hosp_headers)
        assert res.status_code == 200
        dash = res.json()
        print(f"  -> GET /api/admin/dashboard: today_appts={dash['today_appointments']}, active_docs={dash['active_doctors']}, congestion={dash['congestion']}")
        assert len(dash["hourly_load"]) > 0
        assert len(dash["wait_by_dept"]) > 0

        # 2.2 GET /api/admin/queue
        res = await client.get("/api/admin/queue", headers=hosp_headers)
        assert res.status_code == 200
        queues = res.json()
        print(f"  -> GET /api/admin/queue: {len(queues)} doctor queues found")

        # 2.3 POST /api/admin/doctors (create doctor)
        new_doc_payload = {
            "name": "Dr. Test Specialist",
            "specialty": "Neurology",
            "qualifications": ["MBBS", "MD (Neurology)"],
            "fee": 5000.0,
            "experience_years": 8,
            "languages": ["English", "Sinhala"],
            "bio": "Neurology consultant with 8 years of clinical care.",
            "available_today": True
        }
        res = await client.post("/api/admin/doctors", json=new_doc_payload, headers=hosp_headers)
        assert res.status_code == 200
        created_doc = res.json()
        test_doc_id = created_doc["id"]
        print(f"  -> POST /api/admin/doctors: Created doctor {created_doc['name']} ({test_doc_id})")

        # 2.4 POST /api/admin/schedules (generate slots)
        today_str = date.today().isoformat()
        sched_payload = {
            "doctor_id": test_doc_id,
            "date": today_str,
            "start": "18:00",
            "end": "19:00",
            "slot_minutes": 15
        }
        res = await client.post("/api/admin/schedules", json=sched_payload, headers=hosp_headers)
        assert res.status_code == 200
        sched_res = res.json()
        slots_gen = sched_res.get("slots_created", sched_res.get("slots_generated", 0))
        msg = sched_res.get("message", f"Generated {slots_gen} slots")
        print(f"  -> POST /api/admin/schedules: {msg} (slots generated: {slots_gen})")
        assert slots_gen == 4 # 60 min / 15 min = 4 slots

        # 2.5 GET /api/admin/insights (Operational insights)
        res = await client.get("/api/admin/insights", headers=hosp_headers)
        assert res.status_code == 200
        insights_res = res.json()
        print(f"  -> GET /api/admin/insights: {len(insights_res['insights'])} insights (generated_by: {insights_res['generated_by']})")
        for ins in insights_res["insights"]:
            print(f"     * [{ins['severity'].upper()}] {ins['title']}: {ins['recommendation']}")

        # 2.6 POST /api/admin/announcements
        ann_payload = {
            "title": "Hospital Wing Maintenance",
            "message": "Outpatient clinic wing B will undergo ventilation maintenance from 8 PM.",
            "audience": "all"
        }
        res = await client.post("/api/admin/announcements", json=ann_payload, headers=hosp_headers)
        assert res.status_code == 200
        print(f"  -> POST /api/admin/announcements: {res.json()['message']}")

        # =====================================================================
        # 3. SUPER ADMIN TESTS (super@demo.com)
        # =====================================================================
        print("\n--- [3] SUPER ADMIN TESTS ---")
        res = await client.post("/api/auth/login", json={"email": "super@demo.com", "password": "Demo@1234"})
        assert res.status_code == 200, f"Super admin login failed: {res.text}"
        super_token = res.json()["token"]
        super_headers = {"Authorization": f"Bearer {super_token}"}
        print("  -> Super Admin logged in successfully.")

        # 3.1 GET /api/super/stats
        res = await client.get("/api/super/stats", headers=super_headers)
        assert res.status_code == 200
        super_stats = res.json()
        print(f"  -> GET /api/super/stats: hospitals={super_stats['total_hospitals']}, doctors={super_stats['total_doctors']}, patients={super_stats['total_patients']}, appts={super_stats['total_appointments']}, revenue_lkr={super_stats['revenue_lkr']}")
        assert super_stats["total_hospitals"] >= 5
        assert super_stats["total_doctors"] >= 10

        # 3.2 GET /api/super/hospitals & POST /api/super/hospitals
        res = await client.get("/api/super/hospitals", headers=super_headers)
        assert res.status_code == 200
        hosp_list = res.json()
        print(f"  -> GET /api/super/hospitals: {len(hosp_list)} hospitals")

        res = await client.post("/api/super/hospitals", json={
            "name": "Lanka Hospitals Kandy Branch",
            "city": "Kandy",
            "address": "Peradeniya Road, Kandy",
            "phone": "+94 81 223 3445"
        }, headers=super_headers)
        assert res.status_code == 200
        created_hosp = res.json()
        print(f"  -> POST /api/super/hospitals: Created {created_hosp['name']} ({created_hosp['id']})")

        # 3.3 GET /api/super/users
        res = await client.get("/api/super/users", headers=super_headers)
        assert res.status_code == 200
        users_list = res.json()
        print(f"  -> GET /api/super/users: {len(users_list)} registered users")

        # 3.4 GET /api/super/audit-logs
        res = await client.get("/api/super/audit-logs", headers=super_headers)
        assert res.status_code == 200
        logs = res.json()
        print(f"  -> GET /api/super/audit-logs: {len(logs)} audit logs retrieved")

        # 3.5 GET /api/super/agent-runs
        res = await client.get("/api/super/agent-runs", headers=super_headers)
        assert res.status_code == 200
        agent_runs = res.json()
        print(f"  -> GET /api/super/agent-runs: {len(agent_runs)} agent telemetry runs")

        # 3.6 GET /super/system-health
        res = await client.get("/super/system-health", headers=super_headers)
        assert res.status_code == 200
        sys_health = res.json()
        print(f"  -> GET /super/system-health: status={sys_health['status']}, mongo_ok={sys_health['mongodb']['ok']}, recent_agent_runs={len(sys_health['recent_agent_runs'])}")

        # =====================================================================
        # 4. PATIENT STANDBY WAITING LIST & FAMILY TESTS
        # =====================================================================
        print("\n--- [4] PATIENT WAITING LIST & FAMILY MEMBERS TESTS ---")
        res = await client.post("/api/auth/login", json={"email": "patient@demo.com", "password": "Demo@1234"})
        assert res.status_code == 200
        patient_token = res.json()["token"]
        pat_headers = {"Authorization": f"Bearer {patient_token}"}

        # 4.1 POST /api/waiting-list
        res = await client.post("/api/waiting-list", json={
            "doctor_id": "doc-1",
            "date": today_str
        }, headers=pat_headers)
        assert res.status_code == 200
        wait_entry = res.json()
        print(f"  -> POST /api/waiting-list: Joined waiting list (ID: {wait_entry['id']}, status: {wait_entry['status']})")

        # 4.2 GET /api/waiting-list/me
        res = await client.get("/api/waiting-list/me", headers=pat_headers)
        assert res.status_code == 200
        my_waitlist = res.json()
        print(f"  -> GET /api/waiting-list/me: {len(my_waitlist)} standby entries found")
        assert any(w["id"] == wait_entry["id"] for w in my_waitlist)

        # 4.3 POST /api/family-members
        res = await client.post("/api/family-members", json={
            "name": "Nimal Perera",
            "relation": "Father",
            "dob": "1960-05-14"
        }, headers=pat_headers)
        assert res.status_code == 200
        fam_mem = res.json()
        fam_id = fam_mem["id"]
        print(f"  -> POST /api/family-members: Added {fam_mem['name']} ({fam_mem['relation']})")

        # 4.4 GET /api/family-members
        res = await client.get("/api/family-members", headers=pat_headers)
        assert res.status_code == 200
        fam_list = res.json()
        print(f"  -> GET /api/family-members: {len(fam_list)} family members found")
        assert any(m["id"] == fam_id for m in fam_list)

        # 4.5 DELETE /api/family-members/{id}
        res = await client.delete(f"/api/family-members/{fam_id}", headers=pat_headers)
        assert res.status_code == 200
        print(f"  -> DELETE /api/family-members/{fam_id}: {res.json()['message']}")

    await close_mongo_connection()
    print("\n" + "=" * 70)
    print("ALL MILESTONE B6 & B7 TESTS PASSED SUCCESSFULLY!")
    print("=" * 70)

if __name__ == "__main__":
    asyncio.run(run_b6_b7_verification())
