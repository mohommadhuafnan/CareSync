# CareSync AI — Autonomous Healthcare Orchestration & Queue Optimization Platform

> **Team ZENO** • **Problem Statement PS-05: Reducing Hospital Waiting Times**  
> *"One Conversation. Complete Healthcare Coordination."*

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React%2019-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB%20Atlas-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Google Gemini 3.8](https://img.shields.io/badge/Google%20Gemini-3.8%20Flash-4285F4?style=flat&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)

---

## 1. Problem and Solution

### The Problem (PS-05: Outpatient Congestion & Waiting Bottlenecks)
In Sri Lanka and major developing healthcare ecosystems, Outpatient Departments (OPDs) in both public and premier private hospitals (e.g., Asiri Central, Nawaloka, Durdans, Lanka Hospitals) face crippling queue bottlenecks during peak hours (08:30–12:00). 
- **Unpredictable Idle Waiting:** Patients routinely spend 45 to 90+ minutes sitting in overcrowded, contagious waiting halls with zero visibility into doctor arrival times or queue progress.
- **Double-Booking & Race Conditions:** Concurrent booking attempts across disparate desks and phone lines create accidental double-bookings and scheduling friction.
- **Opaque Consultation Costs:** Hidden administrative and hospital facility charges lead to billing surprises at the cashier counter.
- **Doctor Delay Cascade:** When a doctor is delayed in emergency surgery or traffic, the entire clinic schedule stalls without automated notification to incoming patients.

### The Solution: CareSync AI
**CareSync AI** is an autonomous multi-agent healthcare coordination platform and live queue orchestration engine designed to compress hospital waiting times from hours down to minutes.
- **One Conversation Coordination:** Patients describe their symptoms or requested specialists in natural language (English, Sinhala, or Tamil); a 7-agent AI team handles triage, clinician discovery, schedule matching, quotation, and booking.
- **Emergency 1990 Bypass:** Acute, life-threatening symptoms (e.g., severe chest pain, stroke signs) immediately trigger the National 1990 Suwa Seriya emergency ambulance protocol.
- **Zero Double-Booking Guarantee:** Atomic, isolated slot reservation using MongoDB Atlas partial unique indexes and atomic updates prevents race conditions under high concurrency.
- **Dynamic Queue Engine & Delay Propagation:** Predicts expected consultation times and automatically recalculates queues when clinicians report delays, broadcasting real-time updates via WebSockets and email.
- **Four Integrated Portals:** Role-tailored operational workflows for Patients, Doctors, Hospital Administrators, and Platform Super Admins.

---

## 2. Implemented Features

### 🤖 Multi-Agent AI Healthcare Assistant
- **7 Autonomous Specialist Agents:**
  1. *Triage & Safety Agent:* Assesses urgency, flags red-flag symptoms, and routes emergencies to 1990 Suwa Seriya.
  2. *Clinician Discovery Agent:* Matches patients with validated doctors, hospital branches, and clinical specialties.
  3. *Smart Scheduling Agent:* Identifies the earliest optimal consultation slots to minimize congestion.
  4. *Quotation Agent:* Generates transparent, itemized Sri Lankan Rupee (LKR) fee breakdowns (Doctor fee + Hospital facility fee + Taxes) with zero hidden charges.
  5. *Booking & Token Agent:* Executes atomic slot reservations and issues digital consultation tokens.
  6. *Queue Management Agent:* Computes dynamic waiting positions and expected arrival times.
  7. *Notification Agent:* Formats and broadcasts multi-channel alerts across in-app WebSockets and email.
- **Clinical Document Analysis:** Upload medical referral notes, lab reports, or prescription scans (PDF/images); Gemini extracts clinical urgency and recommends appropriate specialists.
- **Trilingual Accessibility:** Conversational support across English, Sinhala (සිංහල), and Tamil (தமிழ்).
- **Sub-2-Second Resilient Fallback:** Powered by Google Gemini 3.8 Flash with an automatic deterministic local rule-based parser in case of network timeouts or offline constraints.

### 👥 Four Role-Based Portals (27 Verified Routes)

#### 1. Patient Portal
- **Conversational Booking & AI Assistant:** Guided natural language flow with interactive confirmation chips, progress indicator, and execution trace logs.
- **Find Doctors & Directory:** Filter by specialty, hospital branch, consultation fee, and next available opening with direct booking pre-fill.
- **My Appointments:** Filter by Upcoming, Past, and Cancelled appointments; export to `.ics` calendar; cancel with automatic slot reallocation.
- **Digital Consultation Pass:** Cryptographically signed QR code modal for contactless clinic check-in.
- **Live Outpatient Queue Tracker:** Real-time token progress bar, serving token indicator, people ahead count, and countdown timer.
- **Family Profiles:** Manage appointments on behalf of dependents (children, elderly parents).
- **Profile & Notification Preferences:** Toggle real-time SMS, WhatsApp, and Email notification channels.

#### 2. Doctor Portal
- **Today's Schedule & Roster:** View scheduled consultations, active patient spotlight, and clinic session toggles.
- **Live Clinic Queue Console:** One-click actions to *Call Patient*, *Check-in*, and *Complete Consultation*.
- **Delay Broadcast Dispatcher:** Broadcast unexpected clinic delays (+10m, +15m, +20m, +30m, +45m) with clinical reasoning; automatically updates all waiting patients.
- **Availability & Slot Settings:** Configure clinic hours, consultation slot duration (e.g., 10m/15m/20m), and vacation pauses.
- **Clinic Analytics:** Track daily patient throughput, average consultation duration, and wait-time trends.

#### 3. Hospital Admin Portal
- **Operations Dashboard:** Real-time metrics across all hospital departments, active doctor counts, and average wait times.
- **Live Multi-Clinic Queue Monitor:** Live congestion heatmaps and alert badges across outpatient departments.
- **Doctor Roster & Schedules:** Onboard medical staff, allocate consultation suites, and generate daily/weekly schedule templates.
- **Gemini AI Bottleneck Insights:** Automated operational recommendations identifying department bottlenecks with `Engine: gemini-3.8-flash` provenance badges.
- **Broadcast Announcements:** Dispatch clinic announcements to all outpatients visiting today.

#### 4. Super Admin Portal
- **Platform Telemetry:** Cross-network metrics tracking onboarded hospitals, active clinicians, total patients, and overall platform revenue in LKR.
- **Hospital Network Management:** Onboard and configure hospital network branches and active operating units.
- **RBAC User Management:** Comprehensive user registry with role filtering, activity auditing, and access deactivation toggles.
- **Immutable Security Audit Trail:** Logged registry of every booking, cancellation, role assignment, and clinician delay.
- **AI Agent Execution Trace:** Deep observability metrics (latency in ms, tool invocations, token usage, model versions).
- **System Infrastructure Health:** Live latency pings for MongoDB Atlas, Google Gemini API, WebSocket hub, and Authentication services.

---

## 3. Technologies Used

| Domain | Technologies & Libraries |
| :--- | :--- |
| **Frontend Framework** | **React 19**, **TypeScript**, **Vite 8** |
| **UI & Styling** | **Tailwind CSS 3.4**, **Lucide React**, **Sonner** (Toasts), **Framer Motion**, **Canvas Confetti** |
| **State & Data Fetching**| **Zustand 5** (Persistent Auth Store), **Axios**, **TanStack React Query** |
| **Data Visualization** | **Recharts 2.15** (Queue wait-time distributions & volume analytics) |
| **Backend API** | **FastAPI 0.115**, **Uvicorn**, **Python 3.11+**, **Pydantic v2** |
| **Database & Concurrency** | **MongoDB Atlas** (Cloud Replica Set), **Motor 3.6** (Async MongoDB Driver) |
| **Authentication & Security**| **JWT (python-jose)**, **Bcrypt / Passlib**, **SlowAPI** (Rate Limiting), **CORS Middleware** |
| **Real-Time Communication**| **WebSockets** (FastAPI WebSocket Hub with multiplexed role rooms) |
| **Email & Notifications** | **Python SMTP** (HTML email dispatch for bookings, delays & cancellations), **Firebase Admin** |
| **AI & Orchestration** | **Google Gemini 3.8 Flash** (`google-genai` SDK), Custom Rule-Based Fallback Parser |
| **Quality & Testing** | **Playwright** (Multi-context E2E browser tests), **Pytest**, **Pytest-asyncio** |

---

## 4. Setup and Run Instructions

### Prerequisites
- **Node.js** (v18.0.0 or higher) and **npm**
- **Python** (v3.11 or higher)
- **MongoDB Atlas** connection string (or a local MongoDB instance)
- **Google Gemini API Key** (optional: rule-based fallback will operate automatically without a key)

---

### Step 1: Clone Repository
```bash
git clone https://github.com/mohommadhuafnan/caresync-ai.git
cd ZENO
```

---

### Step 2: Backend Configuration & Startup

1. **Navigate to backend and create virtual environment:**
   ```bash
   cd backend
   python -m venv venv
   ```
   - **Windows:** `.\venv\Scripts\activate`
   - **Linux/macOS:** `source venv/bin/activate`

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and verify/adjust:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   DB_NAME=caresync_ai
   JWT_SECRET=your_jwt_secret_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.8-flash
   CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   PORT=8000
   ```

4. **Seed Database with Sample Data:**
   Populates hospitals, doctor rosters, available appointment slots, and demo accounts:
   ```bash
   python -m app.seed
   ```

5. **Start FastAPI Backend:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   Backend will be active at `http://localhost:8000` (Interactive Swagger Docs at `http://localhost:8000/docs`).

---

### Step 3: Frontend Setup & Startup

1. **Open a new terminal and navigate to frontend:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   Ensure `.env` contains:
   ```env
   VITE_API_URL=http://localhost:8000
   VITE_USE_MOCK=false
   ```

3. **Start Vite Development Server:**
   ```bash
   npm run dev
   ```
   Frontend will be running at `http://localhost:5173`.

---

### Alternative: Windows One-Click Start
To launch both backend and frontend concurrently in separate terminal windows:
```cmd
.\start-dev.bat
```

---

### Demo Credentials

| Role | Email | Password | Sample User |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@demo.com` | `Demo@1234` | Kamal Perera |
| **Doctor** | `doctor@demo.com` | `Demo@1234` | Dr. Anura Bandara (Cardiologist) |
| **Hospital Admin** | `hospital@demo.com` | `Demo@1234` | Medora Central Hospital |
| **Super Admin** | `super@demo.com` | `Demo@1234` | Platform Administrator |

*Tip: The unified login page (`/login`) includes quick 1-click login chips for all four demo personas.*

---

## 5. Individual Contributions (Team ZENO)

| Team Member / Role | Core Responsibilities & Contributions |
| :--- | :--- |
| **Mohommadhu Afnan**<br>*(Full-Stack Architect & Backend Lead)* | • Designed and engineered the FastAPI async architecture, Motor MongoDB Atlas schemas, and JWT RBAC authentication system.<br>• Implemented atomic slot reservation logic with partial unique indexes to guarantee 100% concurrency safety against double-bookings.<br>• Built real-time WebSocket connection manager and event dispatcher for cross-portal synchronization.<br>• Authored comprehensive verification test suites (`test_concurrency.py`, `test_b1`-`b7.py`). |
| **AI Systems & Orchestration Engineer**<br>*(Team ZENO)* | • Architected the 7-agent autonomous healthcare coordination engine using Google Gemini 3.8 Flash.<br>• Developed the emergency safety triage protocol routing acute symptoms immediately to 1990 Suwa Seriya.<br>• Engineered the sub-2-second deterministic local rule-based fallback state machine.<br>• Built the clinical document/referral image analysis pipeline for AI-assisted specialty matching. |
| **Frontend Lead & UI/UX Designer**<br>*(Team ZENO)* | • Designed and developed the 27-route single-page React 19 application inspired by Sri Lankan healthcare portals.<br>• Created the vivid orange (`#F97316`) and deep teal design system with fully responsive layouts (mobile 375px to 4K).<br>• Implemented real-time interactive patient queue tracker, digital QR pass modal, and doctor queue management console.<br>• Built executive analytics charts using Recharts and interactive notifications via Sonner. |
| **QA, DevOps & Reliability Engineer**<br>*(Team ZENO)* | • Developed multi-context Playwright E2E automation scripts validating simultaneous real-time interactions across 4 browser personas.<br>• Automated database seeding scripts (`seed.py`) with realistic Sri Lankan medical datasets.<br>• Configured HTML email notification previews and SMTP dispatch pipelines.<br>• Conducted stress tests verifying system resilience, zero compilation errors, and API contract conformity. |

---

## 6. External Resources and AI Tools Used

### External Resources & APIs
- **MongoDB Atlas Cloud:** Managed cloud database cluster providing document persistence, TTL indexes, and partial unique indexes for atomic booking locks.
- **Google GenAI SDK (`google-genai`):** Model interface used to invoke Google Gemini 3.8 Flash for multi-turn structured conversations and clinical triage.
- **1990 Suwa Seriya Emergency Guidelines:** Clinical emergency triage protocols modeled on Sri Lanka's national pre-hospital care ambulance service.
- **Asiri Health Network Design & Operational Benchmarks:** Design tokens and real-world OPD operational flow patterns modeled from Sri Lanka's private healthcare sector.
- **Lucide Icons & Tailwind CSS Ecosystem:** Iconography and modern responsive styling utility classes.

### AI Development Tools
- **Google Gemini 3.8 Flash:** Used as the primary runtime LLM powering natural language conversational booking, operational bottleneck insights, and medical document triage.
- **Antigravity AI Assistant:** Utilized during development for code architecture planning, concurrent Playwright script authoring, and automated TypeScript strict audits.

---

## 7. Known Limitations

1. **SMS & WhatsApp Cellular Gateway:** While in-app WebSockets and SMTP email dispatches are fully operational, SMS and WhatsApp delivery modes currently log and generate payload dispatches. Direct cellular delivery requires active API credentials with a Sri Lankan telco gateway (e.g., Dialog/Mobitel Ideamart or Twilio).
2. **Payment Gateway Integration:** Consultation fees and hospital charges are accurately itemized in Sri Lankan Rupees (LKR). However, final checkout currently issues an immediate digital token reservation rather than processing live online card settlements through a merchant IPG (such as LankaPay, PayHere, or Commercial Bank IPG).
3. **Gemini Latency & Offline Fallback:** Gemini 3.8 Flash processes requests in ~720ms. In situations of API rate limiting or zero internet connectivity, the system automatically falls back to the local rule-based parser. While this fallback handles all core booking actions deterministically, it lacks the broader conversational flexibility of the generative model.
4. **Cross-Hospital Electronic Health Record (EHR) Sync:** Hospital branches operate on unified queue coordination, but deep medical record synchronization across disparate legacy hospital databases (HL7/FHIR) is left as a future integration roadmap milestone.

---

## 8. MLH Hack Day Submission & Event Compliance

- **Challenge / Problem Statement:** PS-05: Reducing Hospital Waiting Times
- **Team Name:** ZENO
- **Official Submission Compliance:** In accordance with official MLH Hack Day requirements, this project is submitted via the designated OrganizerHQ Challenges portal prior to the announced deadline.
- **Deadline Adherence:** All code, documentation, and assets included in this repository represent work completed strictly within the hackathon timeframe. No post-deadline modifications have been made without official event-wide extensions.

---

*CareSync AI • Developed with ❤️ by Team ZENO*
