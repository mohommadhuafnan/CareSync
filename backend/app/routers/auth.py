import uuid
from fastapi import APIRouter, HTTPException, status, Depends
from app.database import get_db
from app.auth import get_password_hash, verify_password, create_access_token, get_current_user
from app.models.schemas import RegisterRequest, LoginRequest, LoginResponse, UserResponse

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=LoginResponse)
def register(req: RegisterRequest):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM users WHERE email = ?", (req.email.lower().strip(),))
        if cursor.fetchone():
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

        user_id = f"usr-{uuid.uuid4().hex[:8]}"
        hashed_pwd = get_password_hash(req.password)
        cursor.execute(
            """INSERT INTO users (id, name, email, password_hash, role, phone, disabled) 
            VALUES (?, ?, ?, ?, 'patient', ?, 0)""",
            (user_id, req.name, req.email.lower().strip(), hashed_pwd, req.phone)
        )

        user_obj = UserResponse(
            id=user_id,
            name=req.name,
            email=req.email.lower().strip(),
            role="patient",
            phone=req.phone
        )
        token = create_access_token(data={"sub": user_id, "role": "patient"})
        return LoginResponse(token=token, user=user_obj)

@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE email = ?", (req.email.lower().strip(),))
        user = cursor.fetchone()
        if not user or not verify_password(req.password, user["password_hash"]):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
        
        if user["disabled"]:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")

        user_obj = UserResponse(
            id=user["id"],
            name=user["name"],
            email=user["email"],
            role=user["role"],
            hospital_id=user["hospital_id"],
            doctor_id=user["doctor_id"],
            phone=user["phone"]
        )
        token = create_access_token(data={"sub": user["id"], "role": user["role"]})
        return LoginResponse(token=token, user=user_obj)

@router.get("/me", response_model=UserResponse)
def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        name=current_user["name"],
        email=current_user["email"],
        role=current_user["role"],
        hospital_id=current_user.get("hospital_id"),
        doctor_id=current_user.get("doctor_id"),
        phone=current_user.get("phone")
    )
