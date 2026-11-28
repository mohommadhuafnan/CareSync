import os
import socket
import logging
from typing import Optional
import dns.resolver
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings

logger = logging.getLogger("caresync.database")

# Ensure resilient DNS resolution for Atlas SRV and hostnames on Windows
try:
    orig_getaddrinfo = socket.getaddrinfo
    _custom_resolver = dns.resolver.Resolver(configure=False)
    _custom_resolver.nameservers = ['8.8.8.8', '1.1.1.1', '8.8.4.4']

    def _resilient_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
        try:
            return orig_getaddrinfo(host, port, family, type, proto, flags)
        except socket.gaierror:
            try:
                answers = _custom_resolver.resolve(host, 'A')
                results = []
                for rdata in answers:
                    results.append((
                        socket.AF_INET,
                        socket.SOCK_STREAM if type == 0 else type,
                        proto,
                        '',
                        (rdata.address, int(port) if port else 0)
                    ))
                if results:
                    return results
            except Exception:
                pass
            raise

    socket.getaddrinfo = _resilient_getaddrinfo
    dns.resolver.default_resolver = _custom_resolver
except Exception as e:
    logger.warning("DNS resolver check warning: %s", e)

class Database:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None

db_instance = Database()

async def connect_to_mongo():
    logger.info("Connecting to MongoDB Atlas at %s...", settings.MONGODB_URI.split("@")[-1])
    db_instance.client = AsyncIOMotorClient(
        settings.MONGODB_URI,
        serverSelectionTimeoutMS=8000,
        maxPoolSize=50,
        minPoolSize=10
    )
    db_instance.db = db_instance.client[settings.DB_NAME]
    
    # Verify ping
    await db_instance.db.command("ping")
    logger.info("Successfully connected to MongoDB Atlas database '%s'", settings.DB_NAME)
    
    # Initialize indexes
    await init_indexes()

async def close_mongo_connection():
    if db_instance.client:
        logger.info("Closing MongoDB connection...")
        db_instance.client.close()
        logger.info("MongoDB connection closed.")

def get_database() -> AsyncIOMotorDatabase:
    if db_instance.db is None:
        raise RuntimeError("Database is not initialized. Call connect_to_mongo first.")
    return db_instance.db

def get_collection(name: str):
    return get_database()[name]

# Helper aliases for collections
def get_users_collection(): return get_collection("users")
def get_hospitals_collection(): return get_collection("hospitals")
def get_doctors_collection(): return get_collection("doctors")
def get_specialties_collection(): return get_collection("specialties")
def get_schedules_collection(): return get_collection("schedules")
def get_slots_collection(): return get_collection("slots")
def get_appointments_collection(): return get_collection("appointments")
def get_queues_collection(): return get_collection("queues")
def get_notifications_collection(): return get_collection("notifications")
def get_announcements_collection(): return get_collection("announcements")
def get_conversations_collection(): return get_collection("conversations")
def get_pending_actions_collection(): return get_collection("pending_actions")
def get_booking_sessions_collection(): return get_collection("booking_sessions")
def get_waiting_list_collection(): return get_collection("waiting_list")
def get_family_members_collection(): return get_collection("family_members")
def get_audit_logs_collection(): return get_collection("audit_logs")
def get_agent_runs_collection(): return get_collection("agent_runs")
def get_email_logs_collection(): return get_collection("email_logs")

async def init_indexes():
    db = get_database()
    logger.info("Initializing MongoDB indexes and collections...")

    existing_cols = await db.list_collection_names()
    all_collections = [
        "users", "hospitals", "doctors", "specialties", "schedules", "slots",
        "appointments", "queues", "notifications", "announcements", "conversations",
        "pending_actions", "booking_sessions", "waiting_list", "family_members",
        "audit_logs", "agent_runs", "email_logs"
    ]
    for col_name in all_collections:
        if col_name not in existing_cols:
            try:
                await db.create_collection(col_name)
            except Exception:
                pass

    # 1. users: unique email
    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")

    # 2. slots: doctor_id, date, status compound index
    await db.slots.create_index([("doctor_id", 1), ("date", 1), ("status", 1)])
    await db.slots.create_index("status")

    # 3. appointments: patient_id, date index
    await db.appointments.create_index([("patient_id", 1), ("date", 1)])
    await db.appointments.create_index([("doctor_id", 1), ("date", 1), ("status", 1)])
    await db.appointments.create_index("booking_ref", sparse=True)
    try:
        await db.appointments.create_index(
            [("slot_id", 1)],
            unique=True,
            partialFilterExpression={"status": {"$in": ["waiting", "in_consultation"]}},
            name="uniq_active_slot_appointment"
        )
    except Exception as e:
        logger.debug("Active slot index note: %s", e)

    # 4. pending_actions: TTL index (15 minutes = 900 seconds)
    await db.pending_actions.create_index("created_at", expireAfterSeconds=900)
    await db.pending_actions.create_index([("action_id", 1), ("user_id", 1)])

    # 5. booking_sessions: TTL index (30 minutes = 1800 seconds)
    await db.booking_sessions.create_index("updated_at", expireAfterSeconds=1800)
    await db.booking_sessions.create_index([("conversation_id", 1), ("user_id", 1)])

    # 6. queues: doctor_id and date
    await db.queues.create_index([("doctor_id", 1), ("date", 1)], unique=True)

    # 7. notifications: user_id and created_at
    await db.notifications.create_index([("user_id", 1), ("created_at", -1)])

    # 8. audit_logs and agent_runs: timestamp
    await db.audit_logs.create_index("timestamp", expireAfterSeconds=60*60*24*30)
    await db.agent_runs.create_index("created_at")

    logger.info("All collection indexes verified successfully.")
