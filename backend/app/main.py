import time
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.config import settings
from app.database import connect_to_mongo, close_mongo_connection, db_instance
from app.routers.auth import router as auth_router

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
    # Startup: Connect to MongoDB Atlas and verify indexes
    logger.info("Initializing CareSync AI Backend...")
    try:
        await connect_to_mongo()
        logger.info("MongoDB Atlas connected and indexed.")
    except Exception as e:
        logger.error("Failed to connect to MongoDB Atlas during startup: %s", e)
    
    yield
    
    # Shutdown: Close DB connections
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

# Health Check Endpoint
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

# API Router Mounting
from fastapi import APIRouter
api_router = APIRouter(prefix="/api")
api_router.include_router(auth_router)

# Mount /api
app.include_router(api_router)
