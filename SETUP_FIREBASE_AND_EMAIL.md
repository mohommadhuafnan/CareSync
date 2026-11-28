# CareSync AI - Firebase Authentication & Email/QR Setup Guide

This comprehensive guide walks you through configuring Firebase Authentication (Google Sign-In + Email/Password) and the Transactional Email + QR Verification system for **CareSync AI**.

---

## 1. Firebase Authentication Setup

### Step 1.1: Create a Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** (or **Create a project**).
3. Name your project (e.g. `caresync-ai-demo`), disable Google Analytics (or keep default), and click **Create project**.

### Step 1.2: Enable Authentication Providers
1. In the left navigation, navigate to **Build** > **Authentication**.
2. Click **Get Started**.
3. Under the **Sign-in method** tab:
   - **Google**:
     - Click **Google** > Toggle **Enable**.
     - Set the **Support email for project** to your email.
     - Click **Save**.
   - **Email/Password**:
     - Click **Email/Password** > Toggle **Enable**.
     - (Optional) Toggle **Email link (passwordless sign-in)** if desired.
     - Click **Save**.

### Step 1.3: Add Authorized Domains
In Firebase Console > **Authentication** > **Settings** > **Authorized domains**:
- Ensure `localhost` and `127.0.0.1` are present (default).
- Add your deployed frontend domain (e.g. `caresync-ai.vercel.app` or `caresync.yourdomain.com`).

### Step 1.4: Obtain Web SDK Credentials (Frontend)
1. In Project Overview, click the **Web icon `</>`** to register a web app.
2. App nickname: `CareSync Web`. Click **Register app**.
3. Copy the configuration object:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `appId`
   - `messagingSenderId`
4. Add these values into your `frontend/.env` file:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSyA...
   VITE_FIREBASE_AUTH_DOMAIN=caresync-ai-demo.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=caresync-ai-demo
   VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   ```

### Step 1.5: Generate Firebase Admin Service Account Key (Backend)
1. In Firebase Console, click the **Gear icon (Project settings)** next to Project Overview.
2. Navigate to the **Service accounts** tab.
3. Select **Python** and click **Generate new private key**. Confirm by clicking **Generate key**.
4. A JSON file will download (e.g., `caresync-ai-demo-firebase-adminsdk-xxxxx.json`).

#### Configuring the Backend:
- **For Local Development**:
  Save the file as `backend/firebase-service-account.json` (ensure it is gitignored) and set in `backend/.env`:
  ```env
  FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
  ```
- **For Cloud Production (Render, Railway, Fly.io, Cloud Run)**:
  Instead of committing a file, paste the entire JSON string into the single environment variable:
  ```env
  FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"caresync-ai-demo",...}
  ```
  *(CareSync AI automatically detects and parses `FIREBASE_SERVICE_ACCOUNT_JSON` with fallback to `FIREBASE_SERVICE_ACCOUNT_PATH`).*

---

## 2. Transactional Email & QR Verification Setup

CareSync AI uses a resilient email subsystem that dispatches multi-part HTML & plain-text messages with doctor credentials, hospital location, preparation instructions, and an embedded inline CID + attached scannable QR verification pass.

### Step 2.1: Configuring SMTP (e.g. Gmail, Resend, Brevo, AWS SES)

#### Option A: Gmail SMTP (Fastest for testing & demos)
1. Go to your Google Account > **Security** > **2-Step Verification** (must be enabled).
2. At the bottom of 2-Step Verification, select **App passwords**.
3. Create an app password named `CareSync AI`. Copy the 16-character generated string.
4. Set in `backend/.env`:
   ```env
   EMAIL_PROVIDER=smtp
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=abcd efgh ijkl mnop
   EMAIL_FROM_NAME="CareSync AI"
   EMAIL_FROM_ADDRESS=your-email@gmail.com
   ```

#### Option B: Resend SMTP / SendGrid
```env
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USER=resend
SMTP_PASSWORD=re_123456789_abcdef
EMAIL_FROM_NAME="CareSync AI"
EMAIL_FROM_ADDRESS=appointments@yourdomain.com
```

#### Option C: Simulated Dispatch Mode (Zero-Config Development)
If `SMTP_HOST` or `SMTP_USER` is empty, CareSync AI runs in **Simulated Mode**:
- Emails are rendered, verified, and logged to the MongoDB `email_logs` collection.
- Status is automatically flagged as `sent` for testing and development.
- The server will never crash or block user workflows if credentials are not yet configured.

### Step 2.2: QR Code HMAC Secret & App URL
Set these security parameters in `backend/.env`:
```env
APP_BASE_URL=http://localhost:5173
QR_SIGNING_SECRET=caresync-secure-hmac-secret-replace-with-at-least-32-chars
```
- `APP_BASE_URL`: Base URL encoded inside the QR payload (`{APP_BASE_URL}/verify?code=...`). Point to your production frontend on deployment.
- `QR_SIGNING_SECRET`: Secret key used to sign and verify QR tamper-proof tokens.

---

## 3. Environment Variables Reference

### Backend (`backend/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | Path to downloaded service account JSON | `./firebase-service-account.json` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Full JSON content string (for Render/Vercel) | `{"type":"service_account",...}` |
| `EMAIL_PROVIDER` | Email delivery service type | `smtp` |
| `SMTP_HOST` | Outgoing SMTP host | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP TLS port | `587` |
| `SMTP_USER` | SMTP username or email | `hospital@example.com` |
| `SMTP_PASSWORD` | SMTP password or app password | `app_password_here` |
| `EMAIL_FROM_NAME` | Display name for emails | `CareSync AI` |
| `EMAIL_FROM_ADDRESS` | From header email address | `noreply@caresync.health` |
| `APP_BASE_URL` | Base URL for QR links & verification | `http://localhost:5173` |
| `QR_SIGNING_SECRET` | Secret key for QR HMAC signing | `random_secret_32_chars_minimum` |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | CareSync backend REST API URL | `http://localhost:8000/api` |
| `VITE_WS_URL` | CareSync WebSocket endpoint | `ws://localhost:8000/ws` |
| `VITE_FIREBASE_API_KEY` | Firebase Web API Key | `AIzaSy...` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain | `caresync-ai.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID | `caresync-ai` |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID | `1:123456789:web:abcdef` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM Messaging Sender ID | `123456789012` |

---

## 4. Verification & Testing

### Test Suite Execution
Run the automated verification test suites from the root directory:

```bash
# Test Firebase Authentication (RBAC, upsert, token verification, disabled/unverified checks)
python backend/test_firebase_auth.py

# Test Email Rendering, QR HMAC Signing, Verification & Check-in
python backend/test_part_c.py
```

### Preview Rendered Email
Generate a standalone HTML preview of the booking confirmation email with an embedded QR pass:
```bash
python scripts/preview_email.py
```
Open `scripts/preview_email.html` in any browser to inspect the responsive design, doctor credentials, and scannable QR code.

---

## 5. Security & RBAC Enforcement Guarantees

1. **Strict Role Assignment**: Any new user authenticating through Firebase Google Sign-In or Email/Password is strictly initialized with role `patient`. Administrative roles (`doctor`, `hospital_admin`, `super_admin`) can only be provisioned by authorized admins in MongoDB.
2. **Staff Account Safety**: Existing doctor and hospital administrator email addresses signing in with Google retain their elevated privileges and associated `doctor_id` / `hospital_id`.
3. **No PII in QR Tokens**: QR codes encode only `{ appointment_id, booking_ref, exp }` signed with HMAC-SHA256. Medical history, patient diagnoses, and clinical notes are never stored in the QR code or exposed on public verification endpoints.
4. **Day-End Expiration**: Verification codes automatically expire at 23:59:59 on the appointment day, preventing unauthorized post-date reuse.
5. **Express Check-In Audit**: Every reception check-in records a tamper-proof entry in `audit_logs` and broadcasts instantaneous queue updates to doctors and waiting patients over WebSockets.
