import asyncio
import uuid
import httpx
from app.main import app
from app.database import connect_to_mongo, close_mongo_connection, get_users_collection
from app.security import require_roles, create_access_token

async def run_b1_verification():
    print("=" * 60)
    print("CareSync AI - Milestone B1 Verification")
    print("=" * 60)
    
    # 1. Connect DB
    print("[1] Testing MongoDB Atlas connection...")
    await connect_to_mongo()
    print("  -> Connected and indexes created successfully.")
    
    # 2. Test Client with Lifespan
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Check /health
        print("\n[2] Testing GET /health...")
        res = await client.get("/health")
        print(f"  -> Status: {res.status_code}, Body: {res.json()}")
        assert res.status_code == 200
        assert res.json()["database"] == "connected"
        
        # Check root /
        print("\n[3] Testing GET /...")
        res = await client.get("/")
        print(f"  -> Status: {res.status_code}, Body: {res.json()}")
        assert res.status_code == 200
        assert res.json()["currency"] == "LKR"
        
        # Test Register
        test_email = f"b1_test_{uuid.uuid4().hex[:6]}@demo.com"
        print(f"\n[4] Testing POST /api/auth/register with {test_email}...")
        res = await client.post("/api/auth/register", json={
            "name": "B1 Test Patient",
            "email": test_email,
            "password": "Password123!",
            "phone": "+94771234567"
        })
        print(f"  -> Status: {res.status_code}, Body: {res.json()}")
        assert res.status_code == 200
        data = res.json()
        assert "token" in data
        assert data["user"]["email"] == test_email
        token = data["token"]
        
        # Test Duplicate Register
        print("\n[5] Testing Duplicate Email Registration...")
        res = await client.post("/api/auth/register", json={
            "name": "Duplicate User",
            "email": test_email,
            "password": "Password123!"
        })
        print(f"  -> Status: {res.status_code} (Expected 400)")
        assert res.status_code == 400
        
        # Test Login
        print("\n[6] Testing POST /api/auth/login...")
        res = await client.post("/api/auth/login", json={
            "email": test_email,
            "password": "Password123!"
        })
        print(f"  -> Status: {res.status_code}")
        assert res.status_code == 200
        login_token = res.json()["token"]
        
        # Test GET /api/auth/me
        print("\n[7] Testing GET /api/auth/me with Bearer token...")
        res = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {login_token}"})
        print(f"  -> Status: {res.status_code}, Body: {res.json()}")
        assert res.status_code == 200
        assert res.json()["email"] == test_email
        
        # Test Invalid Token
        print("\n[8] Testing GET /api/auth/me with invalid token...")
        res = await client.get("/api/auth/me", headers={"Authorization": "Bearer invalid_token_123"})
        print(f"  -> Status: {res.status_code} (Expected 401)")
        assert res.status_code == 401
        
        # Clean up test user
        users_col = get_users_collection()
        await users_col.delete_one({"email": test_email})
        print("\n[9] Cleaned up temporary test user.")

    await close_mongo_connection()
    print("\n" + "=" * 60)
    print("MILESTONE B1 VERIFICATION COMPLETED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_b1_verification())
