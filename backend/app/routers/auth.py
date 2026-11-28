import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from app.models.schemas import RegisterRequest, LoginRequest, LoginResponse, UserResponse
from app.database import get_users_collection
from app.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    get_current_user
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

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
        phone=user_doc.get("phone")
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
        phone=user.get("phone")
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
        phone=current_user.get("phone")
    )
