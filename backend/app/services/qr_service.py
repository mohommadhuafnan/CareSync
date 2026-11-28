import hmac
import hashlib
import json
import base64
import io
from datetime import datetime, timezone, time
from typing import Optional, Dict, Any, Tuple
import qrcode
from app.config import settings

def generate_signed_qr_code(appointment_id: str, booking_ref: str, appointment_date: str) -> str:
    """
    Generates a secure, HMAC-signed verification code for an appointment.
    Payload contains: appt_id, booking_ref, and an expiration at the end of the appointment day (23:59:59 UTC).
    Contains ZERO medical information.
    """
    # Calculate expiry: 23:59:59 UTC on appointment date
    try:
        appt_d = datetime.strptime(appointment_date, "%Y-%m-%d").date()
        exp_dt = datetime.combine(appt_d, time(23, 59, 59, tzinfo=timezone.utc))
        exp_ts = int(exp_dt.timestamp())
    except Exception:
        # Fallback 48 hours from now
        exp_ts = int(datetime.now(timezone.utc).timestamp()) + 172800

    payload = {
        "appt_id": appointment_id,
        "ref": booking_ref,
        "exp": exp_ts,
    }

    payload_json = json.dumps(payload, separators=(',', ':'))
    payload_b64 = base64.urlsafe_b64encode(payload_json.encode('utf-8')).decode('utf-8').rstrip('=')

    secret = settings.QR_SIGNING_SECRET.encode('utf-8')
    signature = hmac.new(secret, payload_b64.encode('utf-8'), hashlib.sha256).hexdigest()

    return f"{payload_b64}.{signature}"

def verify_signed_qr_code(code: str) -> Tuple[bool, Optional[Dict[str, Any]], Optional[str]]:
    """
    Verifies the HMAC signature and expiration timestamp of the given code.
    Returns: (is_valid, payload, error_message)
    """
    if not code or '.' not in code:
        return False, None, "Invalid verification code format"

    parts = code.strip().split('.')
    if len(parts) != 2:
        return False, None, "Malformed verification token structure"

    payload_b64, signature = parts[0], parts[1]

    # 1. Verify HMAC Signature
    secret = settings.QR_SIGNING_SECRET.encode('utf-8')
    expected_sig = hmac.new(secret, payload_b64.encode('utf-8'), hashlib.sha256).hexdigest()

    if not hmac.compare_digest(signature, expected_sig):
        return False, None, "Tampered verification code or invalid cryptographic signature"

    # 2. Decode payload
    try:
        # Add padding if stripped
        padding = '=' * (-len(payload_b64) % 4)
        payload_json = base64.urlsafe_b64decode(payload_b64 + padding).decode('utf-8')
        payload = json.loads(payload_json)
    except Exception as e:
        return False, None, f"Failed to parse token payload: {str(e)}"

    # 3. Check expiration
    exp = payload.get("exp")
    if not exp or not isinstance(exp, (int, float)):
        return False, None, "Missing token expiration timestamp"

    now_ts = int(datetime.now(timezone.utc).timestamp())
    if now_ts > exp:
        return False, payload, "Verification QR code has expired (valid through appointment day only)"

    return True, payload, None

def generate_qr_image_bytes(verify_url: str) -> bytes:
    """
    Renders QR code into standard black-on-white PNG bytes for ultra-reliable optical scanning.
    """
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=2,
    )
    qr.add_data(verify_url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()
