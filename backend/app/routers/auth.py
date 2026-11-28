import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from app.models.schemas import (
    RegisterRequest,
    LoginRequest,
    LoginResponse,
    UserResponse,
    FirebaseAuthRequest,
    FirebaseAuthResponse
)
from app.database import get_users_collection
from app.services.firebase_service import verify_firebase_id_token
from app.services.audit_service import log_audit
from app.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    get_current_user
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/firebase", response_model=FirebaseAuthResponse)
async def firebase_auth(req: FirebaseAuthRequest):
    """
    Verifies Firebase ID token server-side.
    - Upserts user in MongoDB by email.
    - New accounts are ALWAYS assigned role "patient".
    - Existing staff/admin accounts keep their existing role.
    - Rejects disabled accounts with 403.
    - Rejects unverified email/password signups with 403.
    - Returns our system JWT and unified user profile.
    """
    decoded = await verify_firebase_id_token(req.id_token)
    
    email = decoded.get("email")
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Firebase user token does not contain a verified email address."
        )
    email = email.lower().strip()
    
    firebase_sign_in_provider = decoded.get("firebase", {}).get("sign_in_provider", "firebase")
    email_verified = decoded.get("email_verified", False)
    
    # Check email verification for password-based logins
    if firebase_sign_in_provider == "password" and not email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email address is not verified. Please verify your email before logging in."
        )
    
    users_col = get_users_collection()
    existing_user = await users_col.find_one({"email": email})
    
    now_iso = datetime.now(timezone.utc).isoformat()
    
    if existing_user:
        if existing_user.get("disabled", False):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is disabled. Please contact system administrator."
            )
        
        is_new_user = False
        update_fields = {
            "firebase_uid": decoded.get("uid"),
            "auth_provider": firebase_sign_in_provider,
            "last_login": now_iso
        }
        if decoded.get("picture"):
            update_fields["photo_url"] = decoded.get("picture")
        if req.phone and not existing_user.get("phone"):
            update_fields["phone"] = req.phone.strip()
        if req.name and not existing_user.get("name"):
            update_fields["name"] = req.name.strip()
            
        await users_col.update_one({"id": existing_user["id"]}, {"$set": update_fields})
        user_doc = {**existing_user, **update_fields}
    else:
        is_new_user = True
        user_id = f"usr-{uuid.uuid4().hex[:10]}"
        resolved_name = (req.name or decoded.get("name") or email.split("@")[0]).strip()
        
        user_doc = {
            "id": user_id,
            "name": resolved_name,
            "email": email,
            "password_hash": None,
            "role": "patient",  # Strictly patient for all new self-registrations
            "hospital_id": None,
            "doctor_id": None,
            "phone": req.phone.strip() if req.phone else None,
            "photo_url": decoded.get("picture"),
            "firebase_uid": decoded.get("uid"),
            "auth_provider": firebase_sign_in_provider,
            "disabled": False,
            "created_at": now_iso,
            "last_login": now_iso
        }
        await users_col.insert_one(user_doc)
    
    # Audit log
    await log_audit(
        actor=user_doc["name"],
        action="FIREBASE_AUTH",
        details=f"Firebase login via {firebase_sign_in_provider} (new_user={is_new_user}, role={user_doc['role']})",
        target=user_doc["id"]
    )
    
    # Create CareSync JWT
    token = create_access_token({
        "sub": user_doc["id"],
        "email": user_doc["email"],
        "role": user_doc["role"],
        "name": user_doc["name"],
        "hospital_id": user_doc.get("hospital_id"),
        "doctor_id": user_doc.get("doctor_id")
    })
    
    user_response = UserResponse(
        id=user_doc["id"],
        name=user_doc["name"],
        email=user_doc["email"],
        role=user_doc["role"],
        hospital_id=user_doc.get("hospital_id"),
        doctor_id=user_doc.get("doctor_id"),
        phone=user_doc.get("phone"),
        photo_url=user_doc.get("photo_url"),
        disabled=user_doc.get("disabled", False)
    )
    
    return FirebaseAuthResponse(
        token=token,
        user=user_response,
        is_new_user=is_new_user
    )

@router.post("/register", response_model=LoginResponse)
async def register(req: RegisterRequest):
    users_col = get_users_collection()
    
    # Check if user already exists
    existing = await users_col.find_one({"email": req.email.lower().strip()})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    user_id = f"usr-{uuid.uuid4().hex[:10]}"
    password_hash = get_password_hash(req.password)
    
    user_doc = {
        "id": user_id,
        "name": req.name.strip(),
        "email": req.email.lower().strip(),
        "password_hash": password_hash,
        "role": "patient",
        "hospital_id": None,
        "doctor_id": None,
        "phone": req.phone.strip() if req.phone else None,
        "disabled": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await users_col.insert_one(user_doc)
    
    token = create_access_token({
        "sub": user_id,
        "email": user_doc["email"],
        "role": user_doc["role"],
        "name": user_doc["name"]
    })
    
    user_response = UserResponse(
        id=user_doc["id"],
        name=user_doc["name"],
        email=user_doc["email"],
        role=user_doc["role"],
        hospital_id=user_doc.get("hospital_id"),
        doctor_id=user_doc.get("doctor_id"),
        phone=user_doc.get("phone"),
        photo_url=user_doc.get("photo_url"),
        disabled=user_doc.get("disabled", False)
    )
    
    return LoginResponse(token=token, user=user_response)

@router.post("/login", response_model=LoginResponse)
async def login(req: LoginRequest):
    users_col = get_users_collection()
    user = await users_col.find_one({"email": req.email.lower().strip()})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not verify_password(req.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if user.get("disabled", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )
    
    token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "role": user["role"],
        "name": user["name"],
        "hospital_id": user.get("hospital_id"),
        "doctor_id": user.get("doctor_id")
    })
    
    user_response = UserResponse(
        id=user["id"],
        name=user["name"],
        email=user["email"],
        role=user["role"],
        hospital_id=user.get("hospital_id"),
        doctor_id=user.get("doctor_id"),
        phone=user.get("phone"),
        photo_url=user.get("photo_url"),
        disabled=user.get("disabled", False)
    )
    
    return LoginResponse(token=token, user=user_response)

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        name=current_user["name"],
        email=current_user["email"],
        role=current_user["role"],
        hospital_id=current_user.get("hospital_id"),
        doctor_id=current_user.get("doctor_id"),
        phone=current_user.get("phone"),
        photo_url=current_user.get("photo_url"),
        disabled=current_user.get("disabled", False)
    )
