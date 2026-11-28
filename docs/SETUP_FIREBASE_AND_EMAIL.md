# CareSync AI — Firebase & Email Configuration Guide

This guide describes how to configure Firebase Authentication and the automated transactional email service for CareSync AI.

---

## 1. Firebase Authentication Setup

CareSync AI supports dual authentication:
1. **Local JWT Authentication** (`/api/auth/login`, `/api/auth/register`) — Default out of the box.
2. **Firebase Auth Integration** — Google Sign-In and phone/email verification via the Firebase Web & Admin SDKs.

### Frontend Configuration (`frontend/.env`)
Create or edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000/ws
VITE_USE_MOCK=false

# Firebase Web App Credentials
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### Backend Configuration (`backend/.env`)
The backend verifies Firebase tokens using the Firebase Admin Python SDK (`firebase-admin`).

You can provide credentials in one of two ways:

#### Option A: Local Service Account JSON File
1. In Firebase Console, navigate to **Project Settings** > **Service accounts**.
2. Click **Generate new private key** and download the JSON file.
3. Place it in `backend/` (ensure it is ignored by git).
4. Set in `backend/.env`:
   ```env
   FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
   FIREBASE_PROJECT_ID=your_project_id
   ```

#### Option B: Raw JSON String (Cloud Deployment: Render / Railway)
Set the entire JSON content in an environment variable:
```env
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}
FIREBASE_PROJECT_ID=your_project_id
```

> **Note:** If no Firebase service account is provided, the backend operates in local JWT mode without interruption.

---

## 2. Transactional Email Setup

CareSync AI sends HTML confirmation emails with HMAC-signed QR codes upon appointment booking, rescheduling, and cancellation.

### Backend Email Configuration (`backend/.env`)
```env
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
EMAIL_FROM_NAME="CareSync AI"
EMAIL_FROM_ADDRESS=notifications@caresync.ai
QR_SIGNING_SECRET=your_hmac_secret_for_qr_verification
APP_BASE_URL=http://localhost:5173
```

### Gmail App Password Setup:
1. Go to your Google Account > **Security** > **2-Step Verification**.
2. Scroll to **App passwords**.
3. Generate a password for "CareSync AI" and paste the 16-character code into `SMTP_PASSWORD`.
4. If SMTP credentials are not supplied, the email service operates in safe simulation mode (`[EMAIL SIMULATION]`), logging rendered emails to MongoDB `email_logs`.
