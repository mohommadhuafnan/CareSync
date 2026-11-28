# CareSync AI Backend API

FastAPI-powered backend implementing the complete **CareSync AI API Contract**.

- **Base URL**: `http://localhost:8000/api`
- **WebSocket URL**: `ws://localhost:8000/ws?token=<JWT>` (also available at `/api/ws`)
- **API Docs (Swagger UI)**: `http://localhost:8000/docs`
- **Currency**: `LKR`
- **Dates**: `YYYY-MM-DD`
- **Times**: `HH:mm` (24h)

---

## Demo Accounts

Password for all demo accounts: **`Demo@1234`**

| Role | Email | Description |
|---|---|---|
| **Patient** | `patient@demo.com` | Kamal Perera - Patient with active appointments & family members |
| **Doctor** | `doctor@demo.com` | Dr. Anura Bandara - Consultant Cardiologist at Asiri Central Hospital |
| **Hospital Admin** | `hospital@demo.com` | Asiri Central Hospital Administrator |
| **Super Admin** | `super@demo.com` | System-wide Administrator |

---

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Development Server
```bash
python run.py
```
Or with uvicorn directly:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Run Automated Contract Verification Tests
```bash
python test_api.py
```

---

## API Overview

### 1. Authentication (`/api/auth`)
- `POST /api/auth/register` - Patient registration `{name, email, password, phone?}`
- `POST /api/auth/login` - Login `{email, password}` -> `{token, user}`
- `GET /api/auth/me` - Authenticated user details

### 2. Public Catalog (`/api`)
- `GET /api/hospitals` - Hospital listings
- `GET /api/specialties` - Medical specialties
- `GET /api/doctors?specialty=&hospital_id=&available_today=&max_fee=&q=` - Filter doctors
- `GET /api/doctors/{id}` - Full doctor profile with qualifications, hospital, rating, next available slot
- `GET /api/doctors/{id}/slots?date=YYYY-MM-DD` - Available/booked time slots

### 3. Patient (`/api`)
- `POST /api/quotations` `{doctor_id}` - Itemized fee breakdown in LKR
- `POST /api/appointments` - Book slot, receive token & queue position
- `GET /api/appointments/me?scope=today|upcoming|past` - Patient appointment history
- `PATCH /api/appointments/{id}/cancel` - Cancel appointment & update queues
- `PATCH /api/appointments/{id}/reschedule` `{new_slot_id}` - Reschedule appointment
- `GET /api/appointments/{id}/queue` - Real-time queue status & estimated wait time
- `POST /api/waiting-list` `{doctor_id, date}` - Join doctor's standby waiting list
- `GET/POST /api/family-members` - Manage dependent family members
- `GET /api/notifications/me`, `PATCH /api/notifications/{id}/read` - In-app notifications

### 4. Doctor Portal (`/api/doctor`)
- `GET /api/doctor/today` - Today's consultation roster with queue order
- `PATCH /api/doctor/appointments/{id}/start` - Call next patient (`in_consultation`)
- `PATCH /api/doctor/appointments/{id}/complete` - Finish consultation (`completed`)
- `PATCH /api/doctor/session` `{state: "paused"|"active"}` - Session state toggle
- `POST /api/doctor/delay` `{minutes, reason}` - Report clinic delay & broadcast WS alert
- `PATCH /api/doctor/availability` `{available: bool}` - Update today's availability
- `POST /api/doctor/reschedule-request` `{appointment_id, reason}` - Request patient reschedule
- `GET /api/doctor/stats` - Clinic KPIs (today's counts, avg consult time, weekly history)

### 5. Hospital Admin (`/api/admin`)
- `GET /api/admin/dashboard` - Clinic load, congestion level, avg wait by department, no-show rate
- `GET/POST/PUT/DELETE /api/admin/doctors` - Doctor roster management
- `POST /api/admin/schedules` `{doctor_id, date, start, end, slot_minutes}` - Bulk slot generator
- `GET /api/admin/queue` - Real-time clinic queues grouped by doctor
- `GET /api/admin/insights` - AI-assisted operational bottlenecks & recommendations
- `GET/POST /api/admin/announcements` - Hospital-wide notices

### 6. Super Admin (`/api/super`)
- `GET /api/super/stats` - Platform health, total doctors, patients, revenue in LKR
- `GET/POST/PATCH /api/super/hospitals` - Hospital onboarding & management
- `GET /api/super/users`, `PATCH /api/super/users/{id}` - RBAC & account disable/enable
- `GET /api/super/audit-logs` - System audit trail
- `GET /api/super/agent-runs` - Multi-agent execution telemetry

### 7. AI Orchestration (`/api/ai`)
- `POST /api/ai/chat` `{message, conversation_id?, language?: "en"|"si"|"ta"}` - Triage, specialist matching, slot finding, interactive cards, and pending actions
- `POST /api/ai/confirm` `{action_id, approve: bool}` - Human-in-the-loop action confirmation & instant execution
- `POST /api/ai/upload` (multipart file) - Medical report / ECG / prescription parser with clinical urgency note

### 8. Real-Time WebSockets (`/ws?token=<JWT>`)
- Event types: `notification`, `queue_update`, `delay`, `slot_offer`
