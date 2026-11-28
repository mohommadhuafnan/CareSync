import asyncio
import uuid
from unittest.mock import patch
import httpx
import pytest
from fastapi import HTTPException, status
from app.main import app
from app.database import connect_to_mongo, close_mongo_connection, get_users_collection

async def run_firebase_auth_tests():
    print("=" * 60)
    print("CareSync AI - Firebase Authentication Test Suite")
    print("=" * 60)
    
    await connect_to_mongo()
    users_col = get_users_collection()
    transport = httpx.ASGITransport(app=app)
    
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Test New Patient User via Firebase (Google Sign-In)
        new_email = f"fb_new_{uuid.uuid4().hex[:6]}@example.com"
        mock_decoded_new = {
            "uid": f"fb-uid-{uuid.uuid4().hex[:8]}",
            "email": new_email,
            "email_verified": True,
            "name": "Firebase Test Patient",
            "picture": "https://example.com/avatar.jpg",
            "firebase": {"sign_in_provider": "google.com"}
        }
        
        print("\n[1] Testing Firebase Auth with new user...")
        with patch("app.routers.auth.verify_firebase_id_token", return_value=mock_decoded_new):
            res = await client.post("/api/auth/firebase", json={
                "id_token": "valid-mock-token-new",
                "phone": "+94770001122"
            })
            print(f"  -> Status: {res.status_code}, Body: {res.json()}")
            assert res.status_code == 200, f"Expected 200, got {res.status_code}"
            data = res.json()
            assert data["is_new_user"] is True
            assert data["user"]["email"] == new_email
            assert data["user"]["role"] == "patient"
            assert data["user"]["photo_url"] == "https://example.com/avatar.jpg"
            assert "token" in data
            
            # Verify CareSync JWT works with /api/auth/me
            me_res = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {data['token']}"})
            assert me_res.status_code == 200
            assert me_res.json()["email"] == new_email

        # 2. Test Existing User Login via Firebase
        print("\n[2] Testing Firebase Auth with existing user...")
        with patch("app.routers.auth.verify_firebase_id_token", return_value=mock_decoded_new):
            res2 = await client.post("/api/auth/firebase", json={
                "id_token": "valid-mock-token-existing"
            })
            print(f"  -> Status: {res2.status_code}, is_new_user: {res2.json().get('is_new_user')}")
            assert res2.status_code == 200
            assert res2.json()["is_new_user"] is False
            assert res2.json()["user"]["role"] == "patient"

        # 3. Test Staff Role Preservation (e.g., Doctor signing in with Firebase)
        staff_email = f"fb_staff_{uuid.uuid4().hex[:6]}@demo.com"
        staff_doc = {
            "id": f"usr-doc-{uuid.uuid4().hex[:8]}",
            "name": "Dr. Kamal Specialist",
            "email": staff_email,
            "role": "doctor",
            "hospital_id": "hosp-1",
            "doctor_id": "doc-1",
            "disabled": False
        }
        await users_col.insert_one(staff_doc)
        
        mock_decoded_staff = {
            "uid": f"fb-uid-staff-{uuid.uuid4().hex[:8]}",
            "email": staff_email,
            "email_verified": True,
            "name": "Dr. Kamal Specialist",
            "firebase": {"sign_in_provider": "google.com"}
        }
        
        print("\n[3] Testing Staff Role Preservation (doctor remains doctor)...")
        with patch("app.routers.auth.verify_firebase_id_token", return_value=mock_decoded_staff):
            res_staff = await client.post("/api/auth/firebase", json={
                "id_token": "valid-mock-token-staff"
            })
            print(f"  -> Status: {res_staff.status_code}, Role: {res_staff.json()['user']['role']}")
            assert res_staff.status_code == 200
            assert res_staff.json()["user"]["role"] == "doctor"
            assert res_staff.json()["is_new_user"] is False

        # 4. Test Disabled User Rejection (403 Forbidden)
        disabled_email = f"fb_disabled_{uuid.uuid4().hex[:6]}@example.com"
        await users_col.insert_one({
            "id": f"usr-dis-{uuid.uuid4().hex[:8]}",
            "name": "Disabled Patient",
            "email": disabled_email,
            "role": "patient",
            "disabled": True
        })
        
        mock_decoded_disabled = {
            "uid": "fb-uid-disabled",
            "email": disabled_email,
            "email_verified": True,
            "name": "Disabled Patient",
            "firebase": {"sign_in_provider": "google.com"}
        }
        
        print("\n[4] Testing Disabled User Rejection (Expected 403)...")
        with patch("app.routers.auth.verify_firebase_id_token", return_value=mock_decoded_disabled):
            res_dis = await client.post("/api/auth/firebase", json={"id_token": "mock-token-disabled"})
            print(f"  -> Status: {res_dis.status_code}, Detail: {res_dis.json().get('detail')}")
            assert res_dis.status_code == 403

        # 5. Test Unverified Email for Password Sign-Up (Expected 403)
        unverified_email = f"fb_unverified_{uuid.uuid4().hex[:6]}@example.com"
        mock_decoded_unverified = {
            "uid": "fb-uid-unverified",
            "email": unverified_email,
            "email_verified": False,
            "name": "Unverified User",
            "firebase": {"sign_in_provider": "password"}
        }
        print("\n[5] Testing Unverified Email Rejection (Expected 403)...")
        with patch("app.routers.auth.verify_firebase_id_token", return_value=mock_decoded_unverified):
            res_unver = await client.post("/api/auth/firebase", json={"id_token": "mock-token-unverified"})
            print(f"  -> Status: {res_unver.status_code}, Detail: {res_unver.json().get('detail')}")
            assert res_unver.status_code == 403
            assert "verified" in res_unver.json()["detail"].lower()

        # 6. Test Invalid or Expired Token (Expected 401)
        print("\n[6] Testing Invalid/Expired Token (Expected 401)...")
        with patch("app.routers.auth.verify_firebase_id_token", side_effect=HTTPException(status_code=401, detail="Firebase ID token has expired")):
            res_inv = await client.post("/api/auth/firebase", json={"id_token": "expired-mock-token"})
            print(f"  -> Status: {res_inv.status_code}, Detail: {res_inv.json().get('detail')}")
            assert res_inv.status_code == 401

        # Clean up test users
        await users_col.delete_many({"email": {"$in": [new_email, staff_email, disabled_email]}})
        print("\n[7] Cleaned up temporary test users.")
        print("=" * 60)
        print("ALL FIREBASE AUTH TESTS PASSED!")
        print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_firebase_auth_tests())
