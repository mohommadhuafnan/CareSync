import asyncio
import os
import sys

# Ensure backend directory is in path
sys.path.insert(0, os.path.abspath("backend"))

from app.config import settings
from app.services.email_service import send_appointment_email_async
from app.database import connect_to_mongo, close_mongo_connection, get_appointments_collection

async def main():
    recipient = sys.argv[1] if len(sys.argv) > 1 else "mohommadhuafnan756@gmail.com"
    print(f"Connecting to MongoDB...")
    await connect_to_mongo()
    
    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"status": {"$in": ["confirmed", "waiting"]}})
    if not appt:
        print("No existing appointment found to test with.")
        await close_mongo_connection()
        return

    print(f"SMTP Configuration: host={settings.SMTP_HOST}, port={settings.SMTP_PORT}, user={settings.SMTP_USER}")
    print(f"Dispatching LIVE appointment email for appointment '{appt.get('id')}' ({appt.get('booking_ref')}) to {recipient}...")
    
    success = await send_appointment_email_async(
        appointment_id=appt["id"],
        email_type="confirmation",
        recipient_email=recipient
    )
    print(f"Result: success={success}")
    await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(main())
