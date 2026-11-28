import os
import html
import uuid
import asyncio
import logging
from datetime import datetime, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
from typing import Dict, Any, Optional, Tuple

import aiosmtplib
from app.config import settings
from app.database import (
    get_appointments_collection,
    get_doctors_collection,
    get_hospitals_collection,
    get_users_collection,
    get_email_logs_collection,
)
from app.services.qr_service import generate_signed_qr_code, generate_qr_image_bytes

logger = logging.getLogger("caresync.email")

def sanitize(val: Any) -> str:
    """Escapes user and database values to prevent HTML injection."""
    if val is None:
        return ""
    return html.escape(str(val))

def render_confirmation_email_html(
    appt: Dict[str, Any],
    doctor: Dict[str, Any],
    hospital: Dict[str, Any],
    qr_cid: str = "cid:qrcode_image"
) -> Tuple[str, str]:
    """
    Renders responsive, vivid orange and white branded HTML confirmation email
    plus plain-text fallback.
    Omits fields missing from database without inventing details.
    """
    booking_ref = sanitize(appt.get("booking_ref", "CS-REF"))
    token_no = sanitize(appt.get("token_no", "1"))
    patient_name = sanitize(appt.get("patient_name", "Valued Patient"))
    appt_date = sanitize(appt.get("date", ""))
    appt_start = sanitize(appt.get("start", ""))
    expected_time = sanitize(appt.get("expected_time") or appt_start)
    est_wait = sanitize(appt.get("queue", {}).get("est_wait_min", appt.get("est_wait_min", 0)))
    fee_val = appt.get("fee", 0.0)
    fee_str = f"LKR {fee_val:,.2f}" if fee_val else "To be confirmed at hospital"

    booked_for = appt.get("booked_for", {})
    booked_for_type = booked_for.get("type", "self")
    booked_for_desc = "Self (Account Holder)" if booked_for_type == "self" else "Family Member"

    # Doctor details strictly from DB
    doc_name = sanitize(doctor.get("name", appt.get("doctor", {}).get("name", "Specialist Physician")))
    doc_specialty = sanitize(doctor.get("specialty", appt.get("doctor", {}).get("specialty", "Specialist")))
    
    quals = doctor.get("qualifications", [])
    quals_str = sanitize(", ".join(quals)) if isinstance(quals, list) and quals else None

    exp_years = doctor.get("experience_years")
    exp_str = f"{exp_years} years clinical experience" if exp_years is not None else None

    langs = doctor.get("languages", [])
    langs_str = sanitize(", ".join(langs)) if isinstance(langs, list) and langs else None

    # Hospital details strictly from DB
    hosp_name = sanitize(hospital.get("name", appt.get("hospital", {}).get("name", "Hospital Clinic")))
    hosp_city = sanitize(hospital.get("city", ""))
    hosp_address = sanitize(hospital.get("address", ""))
    hosp_location = f"{hosp_city} - {hosp_address}" if hosp_address and hosp_city else hosp_city or hosp_address

    # URLs
    live_queue_url = f"{settings.APP_BASE_URL}/patient/queue"
    appointments_url = f"{settings.APP_BASE_URL}/patient/appointments"

    # Plain Text Fallback
    text_content = f"""CareSync AI - Consultation Booking Confirmed
Booking Reference: {booking_ref}
Token Number: #{token_no}

Patient: {patient_name} (Booking for: {booked_for_desc})
Doctor: {doc_name} ({doc_specialty})
Hospital: {hosp_name}{f" ({hosp_location})" if hosp_location else ""}

Date: {appt_date}
Time: {appt_start} (Expected: {expected_time})
Estimated Initial Wait: ~{est_wait} mins
Consultation Fee: {fee_str}

Please show your attached QR code at the reception desk for instant check-in.

Instructions:
- Arrive 15 minutes before your expected time.
- Bring your national ID (NIC) and any relevant referral letters or reports.
- Live Queue Updates: {live_queue_url}
- Reschedule or Cancel: {appointments_url}

Disclaimer: CareSync AI does not provide medical advice. Clinical assessment rests with qualified professionals.
"""

    # Responsive HTML Template with Vivid Orange (#F97316) & Warm White (#FFF7ED) Branding
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your CareSync AI booking is confirmed: {booking_ref}</title>
  <style>
    body {{
      margin: 0;
      padding: 0;
      background-color: #FFFBF7;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1F2937;
      -webkit-font-smoothing: antialiased;
    }}
    .email-container {{
      max-width: 600px;
      margin: 24px auto;
      background-color: #FFFFFF;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(249, 115, 22, 0.08);
      border: 1px solid #FED7AA;
    }}
    .header {{
      background: linear-gradient(135deg, #F97316 0%, #FB923C 50%, #FBBF24 100%);
      padding: 36px 32px;
      text-align: center;
      color: #FFFFFF;
    }}
    .logo-badge {{
      display: inline-block;
      background-color: rgba(255, 255, 255, 0.2);
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 12px;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }}
    .banner-title {{
      margin: 0;
      font-size: 26px;
      font-weight: 900;
      line-height: 1.2;
    }}
    .banner-sub {{
      margin: 8px 0 0;
      font-size: 14px;
      color: #FFF7ED;
    }}
    .content {{
      padding: 32px;
    }}
    .token-card {{
      background: #FFF7ED;
      border: 1.5px dashed #F97316;
      border-radius: 20px;
      padding: 24px;
      text-align: center;
      margin-bottom: 28px;
    }}
    .token-number {{
      font-size: 44px;
      font-weight: 900;
      color: #EA580C;
      line-height: 1;
      margin: 4px 0;
    }}
    .token-label {{
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      color: #C2410C;
    }}
    .ref-badge {{
      display: inline-block;
      margin-top: 10px;
      padding: 4px 12px;
      background-color: #FFFFFF;
      border-radius: 12px;
      font-family: monospace;
      font-size: 13px;
      font-weight: 700;
      color: #1F2937;
      border: 1px solid #FED7AA;
    }}
    .qr-section {{
      text-align: center;
      padding: 20px 0;
      border-top: 1px solid #F3F4F6;
      border-bottom: 1px solid #F3F4F6;
      margin-bottom: 24px;
    }}
    .qr-image {{
      width: 180px;
      height: 180px;
      border-radius: 16px;
      border: 4px solid #FFF7ED;
      box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    }}
    .qr-caption {{
      margin-top: 10px;
      font-size: 12px;
      font-weight: 700;
      color: #F97316;
    }}
    .detail-grid {{
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
    }}
    .detail-grid td {{
      padding: 10px 0;
      vertical-align: top;
      border-bottom: 1px solid #F3F4F6;
      font-size: 13px;
    }}
    .detail-label {{
      color: #6B7280;
      font-weight: 600;
      width: 38%;
    }}
    .detail-value {{
      color: #1F2937;
      font-weight: 700;
      text-align: right;
    }}
    .doctor-box {{
      background-color: #F9FAFB;
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 24px;
      border-left: 4px solid #F97316;
    }}
    .instructions-box {{
      background-color: #FFFBEB;
      border-radius: 16px;
      padding: 16px 20px;
      margin-bottom: 28px;
      border: 1px solid #FDE68A;
      font-size: 12px;
      line-height: 1.6;
      color: #92400E;
    }}
    .btn-container {{
      text-align: center;
      margin: 28px 0 16px;
    }}
    .btn-primary {{
      display: inline-block;
      background-color: #F97316;
      color: #FFFFFF !important;
      padding: 14px 28px;
      border-radius: 14px;
      font-size: 13px;
      font-weight: 800;
      text-decoration: none;
      box-shadow: 0 4px 14px rgba(249, 115, 22, 0.3);
      margin: 0 6px 10px;
    }}
    .btn-secondary {{
      display: inline-block;
      background-color: #F3F4F6;
      color: #4B5563 !important;
      padding: 14px 24px;
      border-radius: 14px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      margin: 0 6px 10px;
    }}
    .footer {{
      background-color: #F9FAFB;
      padding: 24px 32px;
      text-align: center;
      font-size: 11px;
      color: #9CA3AF;
      border-top: 1px solid #E5E7EB;
      line-height: 1.6;
    }}
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo-badge">CareSync AI • Verified Booking</div>
      <h1 class="banner-title">Booking Confirmed!</h1>
      <p class="banner-sub">Your hospital consultation slot has been reserved.</p>
    </div>

    <div class="content">
      <!-- Token & Ref Card -->
      <div class="token-card">
        <div class="token-label">Clinic Queue Token</div>
        <div class="token-number">#{token_no}</div>
        <div>
          <span class="ref-badge">Ref: {booking_ref}</span>
        </div>
      </div>

      <!-- QR Code Section -->
      <div class="qr-section">
        <img src="{qr_cid}" alt="Contactless Check-in QR Code" class="qr-image" />
        <div class="qr-caption">Show this QR code at hospital reception for express check-in</div>
      </div>

      <!-- Doctor Profile Information (Only fields present in DB) -->
      <div class="doctor-box">
        <div style="font-size: 15px; font-weight: 800; color: #1F2937;">{doc_name}</div>
        <div style="font-size: 12px; font-weight: 700; color: #EA580C; margin-top: 2px;">{doc_specialty}</div>
        {f'<div style="font-size: 11px; color: #6B7280; margin-top: 4px;">{quals_str}</div>' if quals_str else ''}
        {f'<div style="font-size: 11px; color: #6B7280;">{exp_str}</div>' if exp_str else ''}
        {f'<div style="font-size: 11px; color: #6B7280;">Consultation Languages: {langs_str}</div>' if langs_str else ''}
      </div>

      <!-- Appointment Details Table -->
      <table class="detail-grid">
        <tr>
          <td class="detail-label">Patient Name</td>
          <td class="detail-value">{patient_name}</td>
        </tr>
        <tr>
          <td class="detail-label">Booking For</td>
          <td class="detail-value">{booked_for_desc}</td>
        </tr>
        <tr>
          <td class="detail-label">Hospital / Clinic</td>
          <td class="detail-value">{hosp_name}{f'<br><span style="font-size:11px;font-weight:400;color:#6B7280;">{hosp_location}</span>' if hosp_location else ''}</td>
        </tr>
        <tr>
          <td class="detail-label">Date & Time</td>
          <td class="detail-value">{appt_date} at {appt_start}</td>
        </tr>
        <tr>
          <td class="detail-label">Expected Consultation</td>
          <td class="detail-value">{expected_time} (~{est_wait} min est. wait)</td>
        </tr>
        <tr>
          <td class="detail-label">Consultation Fee</td>
          <td class="detail-value" style="color: #EA580C;">{fee_str}</td>
        </tr>
      </table>

      <!-- Instructions & Preparation Box -->
      <div class="instructions-box">
        <strong>Important Instructions:</strong><br>
        • Please arrive 15 minutes before your expected consultation time ({expected_time}).<br>
        • Bring your National Identity Card (NIC) or passport.<br>
        • Bring any prior medical records, prescriptions, or referral letters.<br>
        • You will receive automated delay notifications if doctor schedule shifts.
      </div>

      <!-- Action Buttons -->
      <div class="btn-container">
        <a href="{live_queue_url}" class="btn-primary">View Live Queue</a>
        <a href="{appointments_url}" class="btn-secondary">Reschedule or Cancel</a>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      This is an automated confirmation sent by CareSync AI.<br>
      Disclaimer: CareSync AI is a healthcare coordination platform and does not provide clinical diagnosis or medical advice.<br>
      © 2026 CareSync AI • Team ZENO
    </div>
  </div>
</body>
</html>
"""
    return html_content, text_content

def render_reschedule_email_html(
    appt: Dict[str, Any],
    doctor: Dict[str, Any],
    hospital: Dict[str, Any],
    qr_cid: str = "cid:qrcode_image"
) -> Tuple[str, str]:
    """Renders reschedule confirmation email with updated slot details."""
    booking_ref = sanitize(appt.get("booking_ref", "CS-REF"))
    token_no = sanitize(appt.get("token_no", "1"))
    patient_name = sanitize(appt.get("patient_name", "Valued Patient"))
    appt_date = sanitize(appt.get("date", ""))
    appt_start = sanitize(appt.get("start", ""))
    doc_name = sanitize(doctor.get("name", "Doctor"))
    hosp_name = sanitize(hospital.get("name", "Hospital"))

    text = f"""CareSync AI - Appointment Rescheduled
Your booking {booking_ref} with {doc_name} has been rescheduled to {appt_date} at {appt_start}.
Your updated Queue Token is #{token_no}.
Please find your new signed QR code attached for clinic check-in.
"""
    # Replace headline for HTML
    html_raw, _ = render_confirmation_email_html(appt, doctor, hospital, qr_cid)
    html_resched = html_raw.replace("Booking Confirmed!", "Appointment Rescheduled!")
    html_resched = html_resched.replace("Your hospital consultation slot has been reserved.", "Your consultation time has been successfully updated.")
    return html_resched, text

def render_cancellation_email_html(
    appt: Dict[str, Any],
    doctor: Dict[str, Any],
    hospital: Dict[str, Any]
) -> Tuple[str, str]:
    """Renders clear cancellation notice."""
    booking_ref = sanitize(appt.get("booking_ref", "CS-REF"))
    patient_name = sanitize(appt.get("patient_name", "Valued Patient"))
    appt_date = sanitize(appt.get("date", ""))
    appt_start = sanitize(appt.get("start", ""))
    doc_name = sanitize(doctor.get("name", "Doctor"))
    hosp_name = sanitize(hospital.get("name", "Hospital"))

    text = f"""CareSync AI - Appointment Cancelled
Booking Reference: {booking_ref}
Patient: {patient_name}

Your scheduled appointment with {doc_name} at {hosp_name} on {appt_date} at {appt_start} has been cancelled.
If you need to book a new appointment, please visit {settings.APP_BASE_URL}.
"""

    html = f"""<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; background-color: #FFFBF7; padding: 24px; color: #1F2937;">
  <div style="max-width: 520px; margin: 0 auto; background: #fff; border-radius: 20px; padding: 32px; border: 1px solid #FED7AA; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
    <div style="color: #EA580C; font-weight: 800; font-size: 20px; margin-bottom: 12px;">Booking Cancellation Notice</div>
    <p>Dear <strong>{patient_name}</strong>,</p>
    <p>Your appointment reference <strong>{booking_ref}</strong> with <strong>{doc_name}</strong> at <strong>{hosp_name}</strong> on <strong>{appt_date} at {appt_start}</strong> has been cancelled.</p>
    <p style="font-size: 12px; color: #6B7280; margin-top: 20px;">If this was a mistake or you wish to schedule a consultation with another specialist, please visit CareSync AI.</p>
    <div style="margin-top: 24px;">
      <a href="{settings.APP_BASE_URL}/patient/assistant" style="display: inline-block; background-color: #F97316; color: #fff; padding: 12px 24px; border-radius: 12px; font-weight: 700; text-decoration: none;">Book New Appointment</a>
    </div>
  </div>
</body>
</html>"""
    return html, text

async def send_appointment_email_async(
    appointment_id: str,
    email_type: str = "confirmation",
    recipient_email: Optional[str] = None
) -> bool:
    """
    Background Task: Renders and dispatches the booking email with QR code.
    Retries up to 3 times with exponential backoff on transient network failures.
    Updates appointment.email_status and stores record in email_logs.
    Never raises an uncaught exception or rolls back bookings.
    """
    appts_col = get_appointments_collection()
    doctors_col = get_doctors_collection()
    hospitals_col = get_hospitals_collection()
    users_col = get_users_collection()
    email_logs_col = get_email_logs_collection()

    appt = await appts_col.find_one({"id": appointment_id})
    if not appt:
        logger.warning(f"send_appointment_email_async: Appointment {appointment_id} not found.")
        return False

    patient_id = appt.get("patient_id")
    patient = await users_col.find_one({"id": patient_id}) if patient_id else None
    to_email = recipient_email or (patient.get("email") if patient else None)

    # If testing with demo accounts (e.g. patient@demo.com), route to configured SMTP_USER so live email lands in the tester's inbox
    if to_email and ("@demo.com" in to_email or "@example.com" in to_email) and settings.SMTP_USER and "example" not in settings.SMTP_USER:
        logger.info(f"Demo recipient {to_email} redirected to active tester inbox: {settings.SMTP_USER}")
        to_email = settings.SMTP_USER

    if not to_email:
        logger.warning(f"No recipient email found for appointment {appointment_id}")
        await appts_col.update_one({"id": appointment_id}, {"$set": {"email_status": "failed"}})
        return False

    doc_id = appt.get("doctor", {}).get("id") or appt.get("doctor_id")
    doctor = await doctors_col.find_one({"id": doc_id}) if doc_id else {}
    if not doctor:
        doctor = appt.get("doctor", {})

    hosp_id = appt.get("hospital", {}).get("id") or appt.get("hospital_id")
    hospital = await hospitals_col.find_one({"id": hosp_id}) if hosp_id else {}
    if not hospital:
        hospital = appt.get("hospital", {})

    booking_ref = appt.get("booking_ref", "CS-REF")
    appt_date = appt.get("date", datetime.now(timezone.utc).strftime("%Y-%m-%d"))

    # Generate Signed QR Code & Image Bytes
    signed_code = generate_signed_qr_code(appointment_id, booking_ref, appt_date)
    verify_url = f"{settings.APP_BASE_URL}/verify?code={signed_code}"
    qr_bytes = generate_qr_image_bytes(verify_url)

    # Determine subjects and bodies
    if email_type == "reschedule":
        subject = f"Your CareSync AI booking has been rescheduled: {booking_ref}"
        html_body, text_body = render_reschedule_email_html(appt, doctor, hospital)
    elif email_type == "cancellation":
        subject = f"CareSync AI booking cancelled: {booking_ref}"
        html_body, text_body = render_cancellation_email_html(appt, doctor, hospital)
    else:
        subject = f"Your CareSync AI booking is confirmed: {booking_ref}"
        html_body, text_body = render_confirmation_email_html(appt, doctor, hospital)

    # Build MIME message with CID and attachments
    msg = MIMEMultipart("related")
    msg["Subject"] = subject
    msg["From"] = f"{settings.EMAIL_FROM_NAME} <{settings.EMAIL_FROM_ADDRESS}>"
    msg["To"] = to_email

    msg_alternative = MIMEMultipart("alternative")
    msg.attach(msg_alternative)

    # Text & HTML parts
    msg_alternative.attach(MIMEText(text_body, "plain", "utf-8"))
    msg_alternative.attach(MIMEText(html_body, "html", "utf-8"))

    # Inline QR image (CID: qrcode_image)
    if email_type != "cancellation":
        qr_inline = MIMEImage(qr_bytes, "png")
        qr_inline.add_header("Content-ID", "<qrcode_image>")
        qr_inline.add_header("Content-Disposition", "inline", filename="qrcode.png")
        msg.attach(qr_inline)

        # File Attachment
        qr_attach = MIMEImage(qr_bytes, "png")
        qr_attach.add_header("Content-Disposition", "attachment", filename=f"caresync-qr-{booking_ref}.png")
        msg.attach(qr_attach)

    # Attempt Send with Retry (up to 3 times with exponential backoff)
    is_sent = False
    last_error = None
    smtp_configured = bool(settings.SMTP_USER and settings.SMTP_PASSWORD and "example" not in settings.SMTP_USER)

    for attempt in range(1, 4):
        try:
            if not smtp_configured:
                # Simulated dispatch mode for local testing without real credentials
                logger.info(f"[EMAIL SIMULATION] Email to {to_email} rendered successfully ({email_type}, {booking_ref})")
                is_sent = True
                break

            await aiosmtplib.send(
                msg,
                hostname=settings.SMTP_HOST,
                port=settings.SMTP_PORT,
                username=settings.SMTP_USER,
                password=settings.SMTP_PASSWORD,
                start_tls=True,
                timeout=15,
            )
            is_sent = True
            logger.info(f"Email successfully delivered to {to_email} (attempt {attempt})")
            break
        except Exception as e:
            last_error = str(e)
            logger.warning(f"Email delivery attempt {attempt} failed for {to_email}: {e}")
            if attempt < 3:
                await asyncio.sleep(2 ** (attempt - 1)) # 1s, 2s

    final_status = "sent" if is_sent else "failed"

    # Log to email_logs collection
    now_iso = datetime.now(timezone.utc).isoformat()
    log_doc = {
        "id": f"elog-{uuid.uuid4().hex[:10]}",
        "appointment_id": appointment_id,
        "booking_ref": booking_ref,
        "to": to_email,
        "type": email_type,
        "status": final_status,
        "error": last_error if not is_sent else None,
        "attempts": attempt if is_sent else 3,
        "timestamp": now_iso
    }
    await email_logs_col.insert_one(log_doc)

    # Update appointment record
    await appts_col.update_one(
        {"id": appointment_id},
        {"$set": {"email_status": final_status, "updated_at": now_iso}}
    )

    return is_sent
