from typing import List, Optional, Any, Dict, Literal
from pydantic import BaseModel, Field

# AUTH SCHEMAS
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    hospital_id: Optional[str] = None
    doctor_id: Optional[str] = None
    phone: Optional[str] = None
    photo_url: Optional[str] = None
    disabled: Optional[bool] = False

class LoginResponse(BaseModel):
    token: str
    user: UserResponse

class FirebaseAuthRequest(BaseModel):
    id_token: str
    name: Optional[str] = None
    phone: Optional[str] = None

class FirebaseAuthResponse(BaseModel):
    token: str
    user: UserResponse
    is_new_user: bool

# PUBLIC CATALOG SCHEMAS
class HospitalSummary(BaseModel):
    id: str
    name: str
    city: str
    address: Optional[str] = None
    phone: Optional[str] = None

class DoctorSummaryHospital(BaseModel):
    id: str
    name: str
    city: str

class DoctorHospitalRef(BaseModel):
    id: str
    name: str

class DoctorRef(BaseModel):
    id: str
    name: str
    specialty: str

class DoctorItem(BaseModel):
    id: str
    name: str
    specialty: str
    qualifications: List[str]
    hospital: DoctorSummaryHospital
    fee: float
    rating: float
    experience_years: int
    languages: List[str]
    bio: Optional[str] = None
    available_today: bool
    next_slot: Optional[str] = None

class SlotItem(BaseModel):
    id: str
    doctor_id: str
    date: str
    start: str
    end: str
    status: Literal["available", "booked", "blocked", "held"]

# PATIENT CARE & APPOINTMENT SCHEMAS
class QuotationItem(BaseModel):
    label: str
    amount: Optional[float] = None
    note: Optional[str] = None

class QuotationResponse(BaseModel):
    doctor_id: str
    items: List[QuotationItem]
    total_known: float
    currency: str = "LKR"
    disclaimer: str

class BookedFor(BaseModel):
    type: Literal["self", "family"] = "self"
    family_member_id: Optional[str] = None
    consent: Optional[bool] = True

class AppointmentCreateRequest(BaseModel):
    doctor_id: str
    slot_id: str
    booked_for: Optional[BookedFor] = Field(default_factory=lambda: BookedFor(type="self"))
    consent: Optional[bool] = True

class QueueInfo(BaseModel):
    position: int
    est_wait_min: int

class AppointmentObject(BaseModel):
    id: str
    booking_ref: Optional[str] = None
    token_no: int
    patient_id: str
    patient_name: str
    doctor: DoctorRef
    hospital: DoctorHospitalRef
    date: str
    start: str
    end: str
    status: str
    fee: float
    booked_for: Dict[str, Any]
    queue: QueueInfo
    email_status: Optional[str] = "pending"

class AppointmentVerifyResponse(BaseModel):
    valid: bool
    booking_id: Optional[str] = None
    booking_ref: Optional[str] = None
    token_no: Optional[int] = None
    patient_name: Optional[str] = None
    doctor: Optional[str] = None
    hospital: Optional[str] = None
    date: Optional[str] = None
    start: Optional[str] = None
    status: Optional[str] = None
    message: Optional[str] = None

class CheckInRequest(BaseModel):
    code: Optional[str] = None

class CheckInResponse(BaseModel):
    status: str = "checked_in"
    message: Optional[str] = None

class RescheduleRequest(BaseModel):
    new_slot_id: str

class QueueStatusResponse(BaseModel):
    token_no: int
    position: int
    est_wait_min: int
    status: Literal["waiting", "in_consultation", "completed", "cancelled"]
    delay_min: int
    expected_time: str

class WaitingListRequest(BaseModel):
    doctor_id: str
    date: str

class FamilyMemberCreate(BaseModel):
    name: str
    relation: str
    dob: str

class FamilyMemberResponse(BaseModel):
    id: str
    name: str
    relation: str
    dob: str

class NotificationItem(BaseModel):
    id: str
    title: str
    message: str
    type: str
    is_read: bool
    payload: Optional[Dict[str, Any]] = None
    created_at: str

# DOCTOR SCHEMAS
class DoctorSessionStateRequest(BaseModel):
    state: Literal["paused", "active"]

class DoctorDelayRequest(BaseModel):
    minutes: int
    reason: str

class DoctorAvailabilityRequest(BaseModel):
    available: bool

class DoctorRescheduleRequest(BaseModel):
    appointment_id: str
    reason: str

class WeeklyStat(BaseModel):
    day: str
    count: int

class DoctorStatsResponse(BaseModel):
    today_total: int
    completed: int
    waiting: int
    avg_consult_min: float
    weekly: List[WeeklyStat]

# HOSPITAL ADMIN SCHEMAS
class HourlyLoad(BaseModel):
    hour: str
    count: int

class WaitByDept(BaseModel):
    dept: str
    avg_wait: float

class AdminDashboardResponse(BaseModel):
    today_appointments: int
    avg_wait_min: float
    active_doctors: int
    congestion: Literal["low", "medium", "high"]
    hourly_load: List[HourlyLoad]
    wait_by_dept: List[WaitByDept]
    no_show_rate: float

class DoctorCreateAdmin(BaseModel):
    name: str
    specialty: str
    qualifications: List[str]
    fee: float
    experience_years: Optional[int] = 5
    languages: Optional[List[str]] = ["English", "Sinhala"]
    bio: Optional[str] = None
    available_today: Optional[bool] = True

class DoctorUpdateAdmin(BaseModel):
    name: Optional[str] = None
    specialty: Optional[str] = None
    qualifications: Optional[List[str]] = None
    fee: Optional[float] = None
    experience_years: Optional[int] = None
    languages: Optional[List[str]] = None
    bio: Optional[str] = None
    available_today: Optional[bool] = None

class ScheduleCreateRequest(BaseModel):
    doctor_id: str
    date: str
    start: str
    end: str
    slot_minutes: int

class AdminInsightItem(BaseModel):
    title: str
    detail: str
    severity: Literal["info", "warning", "critical"]
    recommendation: str

class AdminInsightsResponse(BaseModel):
    insights: List[AdminInsightItem]
    generated_by: Literal["gemini", "rules"]

class AnnouncementCreate(BaseModel):
    title: str
    message: str
    audience: Optional[str] = "all"

# SUPER ADMIN SCHEMAS
class SuperStatsResponse(BaseModel):
    total_hospitals: int
    total_doctors: int
    total_patients: int
    total_appointments: int
    revenue_lkr: float

class HospitalCreate(BaseModel):
    name: str
    city: str
    address: Optional[str] = None
    phone: Optional[str] = None

class HospitalUpdate(BaseModel):
    name: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None

class SuperUserUpdate(BaseModel):
    role: Optional[str] = None
    disabled: Optional[bool] = None

# AI & CONVERSATIONAL BOOKING SCHEMAS
class AgentTraceItem(BaseModel):
    agent: str
    tool: Optional[str] = None
    status: Literal["success", "error"]
    ms: int

class AICard(BaseModel):
    type: Literal["doctor", "slot", "quote", "referral", "summary"]
    data: Dict[str, Any]

class PendingAction(BaseModel):
    action_id: str
    type: Literal["book", "cancel", "reschedule"]
    summary: str
    payload: Dict[str, Any]

BookingSessionStage = Literal["collecting", "options", "quote", "awaiting_confirmation", "booked", "cancelled"]

class BookingSessionCollected(BaseModel):
    specialty: Optional[str] = None
    hospital_id: Optional[str] = None
    doctor_id: Optional[str] = None
    date: Optional[str] = None
    period: Optional[str] = None
    slot_id: Optional[str] = None
    booked_for: Optional[Dict[str, Any]] = None
    patient_name: Optional[str] = None
    phone: Optional[str] = None
    reason: Optional[str] = None
    language: Optional[Literal["en", "si", "ta"]] = "en"
    quote_acknowledged: Optional[bool] = False

class BookingSession(BaseModel):
    id: str
    stage: BookingSessionStage
    collected: BookingSessionCollected
    missing: List[str]
    progress: int

class AIChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    language: Optional[Literal["en", "si", "ta"]] = "en"
    model: Optional[str] = "gemini-3.8-flash"

class AIChatResponse(BaseModel):
    conversation_id: str
    reply: str
    cards: List[AICard]
    quick_replies: List[str]
    booking_session: Optional[BookingSession] = None
    pending_action: Optional[PendingAction] = None
    agent_trace: List[AgentTraceItem]

class AIConfirmRequest(BaseModel):
    action_id: str
    approve: bool

class AIConfirmResponse(BaseModel):
    appointment: Optional[AppointmentObject] = None
    instructions: List[str] = []
    notification_id: Optional[str] = None
    booking_session: Optional[BookingSession] = None
    message: Optional[str] = None

class SessionResetRequest(BaseModel):
    conversation_id: str

class AIUploadResponse(BaseModel):
    suggested_specialty: str
    summary: str
    urgency_note: str
    disclaimer: str

class WaitingListResponse(BaseModel):
    id: str
    doctor_id: str
    date: str
    patient_id: str
    patient_name: str
    status: str = "waiting"
    created_at: str
