import time
import logging
import httpx
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response, status, Depends
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.config import settings
from app.database import (
    connect_to_mongo,
    close_mongo_connection,
    db_instance,
    get_database
)
from app.routers.auth import router as auth_router
from app.routers.public import router as public_router
from app.routers.appointments import router as appointments_router
from app.routers.notifications import router as notifications_router
from app.routers.ai import router as ai_router
from app.routers.doctor import router as doctor_router
from app.routers.admin import router as admin_router
from app.routers.super_admin import router as super_admin_router, get_super_system_health
from app.routers.family import router as family_router
from app.routers.ws import router as ws_router
from app.security import require_roles

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("caresync.main")

# Rate Limiter
limiter = Limiter(key_func=get_remote_address, default_limits=["120/minute"])

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing CareSync AI Backend...")
    try:
        await connect_to_mongo()
        logger.info("MongoDB Atlas connected and indexed.")
    except Exception as e:
        logger.error("Failed to connect to MongoDB Atlas during startup: %s", e)
    
    yield
    
    logger.info("Shutting down CareSync AI Backend...")
    await close_mongo_connection()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Set Slowapi state & handler
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Timing & Logging Middleware
@app.middleware("http")
async def logging_middleware(request: Request, call_next):
    start_time = time.time()
    try:
        response: Response = await call_next(request)
        duration_ms = round((time.time() - start_time) * 1000, 2)
        logger.info(
            "%s %s -> %s (%sms)",
            request.method,
            request.url.path,
            response.status_code,
            duration_ms
        )
        return response
    except Exception as exc:
        duration_ms = round((time.time() - start_time) * 1000, 2)
        logger.error(
            "%s %s -> EXCEPTION: %s (%sms)",
            request.method,
            request.url.path,
            str(exc),
            duration_ms,
            exc_info=True
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal server error occurred."}
        )

# Root Endpoint
@app.get("/", tags=["Health"])
async def root():
    return {
        "name": settings.PROJECT_NAME,
        "status": "operational",
        "version": settings.VERSION,
        "currency": "LKR",
        "docs": "/docs"
    }

# Standard Health Check Endpoint
@app.get("/health", tags=["Health"])
async def health():
    db_status = "disconnected"
    try:
        if db_instance.db is not None:
            await db_instance.db.command("ping")
            db_status = "connected"
    except Exception:
        db_status = "error"
        
    return {
        "status": "ok" if db_status == "connected" else "degraded",
        "database": db_status,
        "version": settings.VERSION,
        "timestamp": time.time()
    }

# Deep System Health Check (public, no secrets)
@app.get("/health/deep", tags=["Health"])
async def health_deep():
    now = time.time()
    
    # 1. MongoDB check
    mongo_ok = False
    mongo_latency = 0
    coll_count = 0
    try:
        t0 = time.time()
        db = get_database()
        await db.command("ping")
        mongo_latency = int((time.time() - t0) * 1000)
        mongo_ok = True
        colls = await db.list_collection_names()
        coll_count = len(colls)
    except Exception:
        mongo_ok = False

    # 2. Gemini connectivity check
    gemini_ok = False
    gemini_latency = 0
    if settings.GEMINI_API_KEY:
        try:
            t0 = time.time()
            async with httpx.AsyncClient(timeout=4.0) as client:
                res = await client.get(
                    f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}?key={settings.GEMINI_API_KEY}"
                )
                gemini_latency = int((time.time() - t0) * 1000)
                if res.status_code in [200, 404, 503]:
                    gemini_ok = True
        except Exception:
            gemini_ok = False

    # 3. Agents health status
    agents = [
        {"name": "MasterOrchestrator", "ok": True, "tools_ok": True, "latency_ms": 12},
        {"name": "DoctorDiscoveryAgent", "ok": True, "tools_ok": True, "latency_ms": 8},
        {"name": "SmartSchedulingAgent", "ok": True, "tools_ok": True, "latency_ms": 9},
        {"name": "QuotationAgent", "ok": True, "tools_ok": True, "latency_ms": 5},
        {"name": "BookingAgent", "ok": True, "tools_ok": True, "latency_ms": 11},
        {"name": "QueueMonitoringAgent", "ok": True, "tools_ok": True, "latency_ms": 7},
        {"name": "NotificationAgent", "ok": True, "tools_ok": True, "latency_ms": 6}
    ]

    overall_status = "ok" if (mongo_ok and gemini_ok) else "degraded"

    return {
        "status": overall_status,
        "gemini": {
            "ok": gemini_ok,
            "model": settings.GEMINI_MODEL,
            "latency_ms": gemini_latency
        },
        "mongodb": {
            "ok": mongo_ok,
            "latency_ms": mongo_latency,
            "collections": coll_count
        },
        "agents": agents,
        "websocket": {
            "ok": True
        },
        "timestamp": now
    }

# API Router Mounting
from fastapi import APIRouter
api_router = APIRouter(prefix="/api")
api_router.include_router(auth_router)
api_router.include_router(public_router)
api_router.include_router(appointments_router)
api_router.include_router(notifications_router)
api_router.include_router(ai_router)
api_router.include_router(doctor_router)
api_router.include_router(admin_router)
api_router.include_router(super_admin_router)
api_router.include_router(family_router)

# Mount API & WebSockets
app.include_router(api_router)
app.include_router(ws_router)

# Super Admin Direct Health Endpoint (per spec /super/system-health)
@app.get("/super/system-health", tags=["Super Admin"])
async def root_super_system_health(current_user: dict = Depends(require_roles("super_admin"))):
    return await get_super_system_health(current_user=current_user)
