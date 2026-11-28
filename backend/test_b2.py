import asyncio
import httpx
from datetime import date, timedelta
from app.main import app
from app.database import connect_to_mongo, close_mongo_connection

async def run_b2_verification():
    print("=" * 60)
    print("CareSync AI - Milestone B2 Verification")
    print("=" * 60)
    
    await connect_to_mongo()
    
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Test Hospitals
        print("\n[1] Testing GET /api/hospitals...")
        res = await client.get("/api/hospitals")
        assert res.status_code == 200
        hospitals = res.json()
        print(f"  -> Found {len(hospitals)} hospitals:")
        for h in hospitals:
            print(f"     - {h['name']} ({h['city']})")
        assert len(hospitals) >= 3
        cities = {h['city'] for h in hospitals}
        assert "Colombo" in cities
        assert "Kandy" in cities
        
        # 2. Test Specialties
        print("\n[2] Testing GET /api/specialties...")
        res = await client.get("/api/specialties")
        assert res.status_code == 200
        specs = res.json()
        print(f"  -> Found {len(specs)} specialties: {specs}")
        assert len(specs) == 8
        assert "Cardiology" in specs
        assert "General Medicine" in specs
        
        # 3. Test Doctors List
        print("\n[3] Testing GET /api/doctors...")
        res = await client.get("/api/doctors")
        assert res.status_code == 200
        docs = res.json()
        print(f"  -> Found {len(docs)} active doctors.")
        assert len(docs) >= 12
        
        # 4. Filter Doctors by Specialty
        print("\n[4] Testing GET /api/doctors?specialty=Cardiology...")
        res = await client.get("/api/doctors", params={"specialty": "Cardiology"})
        assert res.status_code == 200
        cardio_docs = res.json()
        print(f"  -> Found {len(cardio_docs)} cardiologists:")
        for d in cardio_docs:
            print(f"     - {d['name']} ({d['hospital']['name']}), fee: LKR {d['fee']}, next slot: {d['next_slot']}")
        assert len(cardio_docs) >= 2
        
        # 5. Filter Doctors by Fee & Search Query
        print("\n[5] Testing GET /api/doctors with max_fee and search query 'anura'...")
        res = await client.get("/api/doctors", params={"max_fee": 5000, "q": "anura"})
        assert res.status_code == 200
        anura_list = res.json()
        assert len(anura_list) == 1
        doc1 = anura_list[0]
        assert doc1["id"] == "doc-1"
        assert doc1["name"] == "Dr. Anura Bandara"
        print(f"  -> Found: {doc1['name']}, Qualifications: {doc1['qualifications']}, Rating: {doc1['rating']}")
        
        # 6. Get Doctor by ID
        print(f"\n[6] Testing GET /api/doctors/{doc1['id']}...")
        res = await client.get(f"/api/doctors/{doc1['id']}")
        assert res.status_code == 200
        detail = res.json()
        assert detail["id"] == "doc-1"
        assert detail["hospital"]["id"] == "hosp-1"
        assert detail["hospital"]["name"] == "Medora Central Hospital"
        print(f"  -> Profile verified: {detail['name']} at {detail['hospital']['name']}")
        
        # 7. Get Doctor Slots
        today_str = date.today().isoformat()
        tomo_str = (date.today() + timedelta(days=1)).isoformat()
        print(f"\n[7] Testing GET /api/doctors/{doc1['id']}/slots for today ({today_str})...")
        res = await client.get(f"/api/doctors/{doc1['id']}/slots", params={"date": today_str})
        assert res.status_code == 200
        slots = res.json()
        print(f"  -> Found {len(slots)} slots today.")
        assert len(slots) > 0
        booked = [s for s in slots if s["status"] == "booked"]
        available = [s for s in slots if s["status"] == "available"]
        print(f"     - Booked: {len(booked)}, Available: {len(available)}")
        assert len(booked) >= 3 # first 3 slots booked as per seed
        assert len(available) >= 1
        
        # 8. Check Tomorrow Slots
        print(f"\n[8] Testing GET /api/doctors/{doc1['id']}/slots for tomorrow ({tomo_str})...")
        res = await client.get(f"/api/doctors/{doc1['id']}/slots", params={"date": tomo_str})
        assert res.status_code == 200
        tomo_slots = res.json()
        assert len(tomo_slots) > 0
        avail_tomo = [s for s in tomo_slots if s["status"] == "available"]
        print(f"  -> Tomorrow slots: {len(avail_tomo)} available slots.")
        assert len(avail_tomo) >= 5
        
        # 9. Deep Health Check Endpoint
        print("\n[9] Testing GET /health/deep...")
        res = await client.get("/health/deep")
        assert res.status_code == 200
        deep = res.json()
        print(f"  -> Deep Health Status: {deep['status']}")
        print(f"     - MongoDB: ok={deep['mongodb']['ok']}, collections={deep['mongodb']['collections']}, latency={deep['mongodb']['latency_ms']}ms")
        print(f"     - Gemini: ok={deep['gemini']['ok']}, model={deep['gemini']['model']}, latency={deep['gemini']['latency_ms']}ms")
        print(f"     - Agents: count={len(deep['agents'])}, all ok={all(a['ok'] for a in deep['agents'])}")
        assert deep["mongodb"]["ok"] is True
        assert deep["websocket"]["ok"] is True

    await close_mongo_connection()
    print("\n" + "=" * 60)
    print("MILESTONE B2 VERIFICATION COMPLETED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_b2_verification())
