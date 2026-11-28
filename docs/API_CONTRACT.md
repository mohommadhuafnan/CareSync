# CareSync AI - Comprehensive API Contract (v2.0)

Team: **ZENO** | Hackathon PS-05: *Reducing Hospital Waiting Times*  
Base URL: `http://localhost:8000/api`  
WebSocket URL: `ws://localhost:8000/ws?token=<JWT>` (and `/api/ws`)  
Currency: `LKR` | Date Format: `YYYY-MM-DD` | Time Format: `HH:mm` (24h)  

---

## 1. Authentication (`/api/auth`)
- **`POST /api/auth/register`**
  - Body: `{ name: str, email: str, password: str, phone?: str }`
  - Response (200): `{ token: str, user: UserObject }`
- **`POST /api/auth/login`**
  - Body: `{ email: str, password: str }`
  - Response (200): `{ token: str, user: UserObject }`
- **`POST /api/auth/firebase`**
  - Body: `{ id_token: str, name?: str, phone?: str }`
  - Response (200): `{ token: str, user: UserObject, is_new_user: bool }`
  - Notes:
    - Verifies the Firebase ID token server-side via `firebase-admin`.
    - Upserts user into MongoDB. New accounts strictly assigned role `patient`.
    - Existing staff/admin accounts signing in via Firebase preserve their assigned role.
    - Rejects disabled users with 403 Forbidden.
    - Rejects unverified email/password signups with 403 Forbidden.
    - Issues a standard CareSync application JWT token.
- **`GET /api/auth/me`** (Requires Bearer JWT)
  - Response (200): `{ id: str, name: str, email: str, role: "patient"|"doctor"|"hospital_admin"|"super_admin", hospital_id?: str, doctor_id?: str, phone?: str, photo_url?: str }`

---

## 2. Public Catalog (`/api`)
- **`GET /api/hospitals`** -> `List[HospitalSummary]`
- **`GET /api/specialties`** -> `List[str]`
- **`GET /api/doctors`** -> `List[DoctorItem]`
  - Query Params: `specialty`, `hospital_id`, `available_today`, `max_fee`, `q`
- **`GET /api/doctors/{id}`** -> `DoctorItem`
- **`GET /api/doctors/{id}/slots`** -> `List[SlotItem]`
  - Query Params: `date` (`YYYY-MM-DD`)

---

## 3. Patient Care & Appointments (`/api`)
- **`POST /api/quotations`** (Patient)
  - Body: `{ doctor_id: str }`
  - Response (200):
    ```json
    {
      "doctor_id": "doc-1",
      "items": [
        { "label": "Doctor Consultation Fee", "amount": 3500.0, "note": "..." },
        { "label": "Hospital Infrastructure & Service Fee", "amount": 1000.0, "note": "..." },
        { "label": "Digital Platform & Priority Queue Fee", "amount": 250.0, "note": "..." },
        { "label": "Diagnostic / Special Investigations", "amount": null, "note": "To be confirmed at hospital" }
      ],
      "total_known": 4750.0,
      "currency": "LKR",
      "disclaimer": "Facility charges guaranteed. Diagnostics billed upon clinical evaluation."
    }
    ```
- **`POST /api/appointments`** (Atomic Slot Booking)
  - Body: `{ doctor_id: str, slot_id: str, booked_for?: { type: "self"|"family", family_member_id?: str }, consent?: bool }`
  - Response (200): `AppointmentObject`
    - Contains: `id`, `booking_ref` (e.g. `CS-20261128-0007`), `token_no`, `status`, `email_status` (`"sent"` | `"failed"` | `"pending"`), `queue: { position, est_wait_min }`, `delay_min`, `expected_time`, doctor/hospital details.
  - Error (409 Conflict): Slot taken
- **`GET /api/appointments/me`**
  - Query Params: `scope` (`today` | `upcoming` | `past`)
  - Response (200): `List[AppointmentObject]` with `booking_ref` and `email_status`.
- **`GET /api/appointments/verify?code=<signed_code>`** (Public, rate-limited)
  - Validates HMAC-SHA256 signature and expiration (end of appointment day).
  - Response (200):
    ```json
    {
      "valid": true,
      "booking_id": "appt-...",
      "booking_ref": "CS-20261128-0007",
      "token_no": 4,
      "patient_name": "Kamal Perera",
      "doctor": "Dr. Anura Bandara",
      "hospital": "Medora Central Hospital",
      "date": "2026-11-29",
      "start": "09:00",
      "status": "confirmed"
    }
    ```
  - Response (400/404): `{ "valid": false, "detail": "Invalid or expired verification code" }`
- **`GET /api/appointments/{id}/qr`** (Patient owner or hospital staff)
  - Response (200): `image/png` raw bytes (scannable high-contrast QR pass encoding signed verification URL).
- **`PATCH /api/appointments/{id}/check-in`** (Doctor or Hospital Admin of the hospital)
  - Body: `{ code?: str }`
  - Response (200):
    ```json
    {
      "status": "checked_in",
      "appointment_id": "appt-...",
      "booking_ref": "CS-20261128-0007",
      "checked_in_at": "2026-11-28T14:00:00Z"
    }
    ```
  - Side effects: Updates appointment status to `checked_in`, records audit log, broadcasts real-time WebSocket queue update.
- **`POST /api/appointments/{id}/resend-email`** (Patient owner, rate-limited: 1 per 60s)
  - Response (200): `{ "sent": true, "message": "Booking confirmation email resent" }`
- **`PATCH /api/appointments/{id}/cancel`**
  - Response (200): `{ success: true, message: "..." }`
  - Side effects: Automatically triggers booking cancellation email to patient.
- **`PATCH /api/appointments/{id}/reschedule`**
  - Body: `{ new_slot_id: str }`
  - Side effects: Automatically triggers booking reschedule notification email to patient.
- **`GET /api/appointments/{id}/queue`**
  - Response (200): `{ token_no: int, position: int, est_wait_min: int, status: str, delay_min: int, expected_time: str }`
- **`GET /api/notifications/me`** -> `List[NotificationItem]`
- **`PATCH /api/notifications/{id}/read`** -> `{ success: true }`
- **`POST /api/waiting-list`** -> `{ id, doctor_id, date, status: "waiting" }`
- **`GET /api/family-members`**, **`POST /api/family-members`**

---

## 4. AI Multi-Agent Conversational Booking (`/api/ai`)
*All AI endpoints are restricted to patients only (Staff get 403 Forbidden).*

### `POST /api/ai/chat`
- Body:
  ```json
  {
    "message": "I need to see a cardiologist tomorrow morning under 5000",
    "conversation_id": "conv-12345",
    "language": "en"
  }
  ```
- Response (200):
  ```json
  {
    "conversation_id": "conv-12345",
    "reply": "I found 2 top Cardiologists available tomorrow morning. Would you like Dr. Anura Bandara at Medora Central Hospital?",
    "cards": [
      {
        "type": "doctor",
        "data": { "id": "doc-1", "name": "Dr. Anura Bandara", "specialty": "Cardiology", "fee": 3500.0, ... }
      },
      {
        "type": "slot",
        "data": { "slot_id": "slot-doc-1-2026-11-29-1", "date": "2026-11-29", "start": "09:00", "end": "09:30" }
      }
    ],
    "quick_replies": ["Dr. Anura Bandara", "Dr. Nishantha Silva", "Change Date"],
    "booking_session": {
      "id": "sess-6789",
      "stage": "options",
      "collected": {
        "specialty": "Cardiology",
        "date": "2026-11-29",
        "period": "morning",
        "doctor_id": null,
        "slot_id": null,
        "booked_for": { "type": "self" },
        "patient_name": "Kamal Perera",
        "phone": "+94771234567",
        "reason": null,
        "language": "en",
        "quote_acknowledged": false
      },
      "missing": ["doctor_id", "slot_id", "quote_acknowledged"],
      "progress": 55
    },
    "pending_action": null,
    "agent_trace": [
      { "agent": "DoctorDiscoveryAgent", "tool": "searchDoctors", "status": "success", "ms": 28 },
      { "agent": "SmartSchedulingAgent", "tool": "getAvailableSlots", "status": "success", "ms": 32 }
    ]
  }
  ```

### `POST /api/ai/confirm`
- Body:
  ```json
  {
    "action_id": "act-book-9876",
    "approve": true
  }
  ```
- Response (200):
  ```json
  {
    "appointment": { "id": "appt-xyz", "token_no": 4, "queue": { "position": 2, "est_wait_min": 15 }, ... },
    "instructions": [
      "Arrive 15 minutes before your expected time.",
      "Bring your national ID (NIC) and any referral letters or previous medical reports.",
      "Preparation notes: Standard outpatient consultation (no fasting required unless blood tests are ordered).",
      "How to cancel or reschedule: Use the AI assistant anytime or visit My Appointments.",
      "You will get a live alert if the doctor runs late."
    ],
    "notification_id": "notif-abc1234",
    "booking_session": {
      "id": "sess-6789",
      "stage": "booked",
      "progress": 100
    }
  }
  ```

### `POST /api/ai/session/reset`
- Body:
  ```json
  {
    "conversation_id": "conv-12345"
  }
  ```
- Response (200):
  ```json
  {
    "success": true,
    "message": "Booking session reset successfully"
  }
  ```

### `POST /api/ai/upload` (Multipart file: referral, ECG, lab report)
- Accepts: PDF, PNG, JPG (Max 5 MB)
- Response (200):
  ```json
  {
    "suggested_specialty": "Cardiology",
    "summary": "Electrocardiogram showing normal sinus rhythm with occasional PVCs.",
    "urgency_note": "Routine consultation recommended within 48-72 hours. Seek immediate emergency care (1990) if experiencing acute chest pain or shortness of breath.",
    "disclaimer": "AI suggestion only. Final clinical assessment rests with qualified medical professionals."
  }
  ```

---

## 5. Doctor Portal (`/api/doctor`)
- `GET /api/doctor/today` -> List of today's appointments in queue order
- `PATCH /api/doctor/appointments/{id}/start` -> Set status to `in_consultation`
- `PATCH /api/doctor/appointments/{id}/complete` -> Set status to `completed`
- `PATCH /api/doctor/session` -> Toggle `active` | `paused`
- `POST /api/doctor/delay` -> Body: `{ minutes: int, reason: str }` (broadcasts WS alert & recalculates queue)
- `PATCH /api/doctor/availability` -> Body: `{ available: bool }`
- `POST /api/doctor/reschedule-request` -> Body: `{ appointment_id: str, reason: str }`
- `GET /api/doctor/stats` -> Clinic KPIs, waiting, completed, avg consult time, weekly history

---

## 6. Hospital Admin Portal (`/api/admin`)
- `GET /api/admin/dashboard` -> Today's appointments, avg wait, congestion level, hourly load, wait by department, no-show rate
- `GET /api/admin/doctors`, `POST /api/admin/doctors`
- `POST /api/admin/schedules` -> Generate time slots
- `GET /api/admin/queue` -> Real-time queues grouped by doctor
- `GET /api/admin/insights` -> AI-assisted operational bottlenecks & actionable recommendations
- `GET /api/admin/announcements`, `POST /api/admin/announcements`

---

## 7. Super Admin & System Telemetry (`/api/super`)
- `GET /api/super/stats` -> System wide metrics, total doctors, patients, revenue in LKR
- `GET /api/super/hospitals`, `POST /api/super/hospitals`
- `GET /api/super/users`, `PATCH /api/super/users/{id}`
- `GET /api/super/audit-logs` -> Security audit trail
- `GET /api/super/agent-runs` -> Multi-agent execution telemetry
- **`GET /super/system-health`** -> Deep system health + last 20 agent runs and error logs

---

## 8. Health & Observability (`/health`, `/health/deep`)
- **`GET /health`** -> Standard liveness probe
- **`GET /health/deep`** (Public, no secrets):
  ```json
  {
    "status": "ok",
    "gemini": { "ok": true, "model": "gemini-3.8-flash", "latency_ms": 718 },
    "mongodb": { "ok": true, "latency_ms": 149, "collections": 14 },
    "agents": [
      { "name": "MasterOrchestrator", "ok": true, "tools_ok": true, "latency_ms": 12 },
      { "name": "DoctorDiscoveryAgent", "ok": true, "tools_ok": true, "latency_ms": 8 },
      { "name": "SmartSchedulingAgent", "ok": true, "tools_ok": true, "latency_ms": 9 },
      { "name": "QuotationAgent", "ok": true, "tools_ok": true, "latency_ms": 5 },
      { "name": "BookingAgent", "ok": true, "tools_ok": true, "latency_ms": 11 },
      { "name": "QueueMonitoringAgent", "ok": true, "tools_ok": true, "latency_ms": 7 },
      { "name": "NotificationAgent", "ok": true, "tools_ok": true, "latency_ms": 6 }
    ],
    "websocket": { "ok": true },
    "timestamp": 1795844876.65
  }
  ```
