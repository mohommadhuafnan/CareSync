import os
import sys

# Ensure backend modules can be imported
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from app.services.email_service import render_confirmation_email_html
from app.services.qr_service import generate_signed_qr_code, generate_qr_image_bytes
import base64

def generate_preview():
    appt = {
        "id": "appt-demo-preview",
        "booking_ref": "CS-20261128-0007",
        "token_no": 4,
        "patient_name": "Kamal Perera",
        "date": "2026-11-28",
        "start": "10:30",
        "expected_time": "10:45",
        "fee": 4750.0,
        "status": "waiting",
        "queue": {
            "position": 3,
            "est_wait_min": 15
        },
        "booked_for": {
            "type": "self"
        }
    }

    doctor = {
        "id": "doc-1",
        "name": "Dr. Anura Bandara",
        "specialty": "Cardiology",
        "qualifications": ["MBBS (Colombo)", "MD (Cardiology)", "FRCP (UK)"],
        "experience_years": 16,
        "languages": ["English", "Sinhala"],
        "fee": 3500.0
    }

    hospital = {
        "id": "hosp-1",
        "name": "Medora Central Hospital",
        "city": "Colombo 05",
        "address": "114 Norris Canal Road"
    }

    # Generate QR Code & Data URL for standalone HTML preview
    code = generate_signed_qr_code(appt["id"], appt["booking_ref"], appt["date"])
    qr_bytes = generate_qr_image_bytes(f"http://localhost:5173/verify?code={code}")
    b64_qr = f"data:image/png;base64,{base64.b64encode(qr_bytes).decode('utf-8')}"

    html_content, text_content = render_confirmation_email_html(
        appt, doctor, hospital, qr_cid=b64_qr
    )

    out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "preview_email.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html_content)

    print(f"Sample rendered email preview saved to: {out_path}")
    print(f"Size: {len(html_content)} characters")

if __name__ == "__main__":
    generate_preview()
