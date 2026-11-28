import os
from typing import List, Optional
from dotenv import load_dotenv

# Load .env file
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"))

class Settings:
    PROJECT_NAME: str = "CareSync AI API"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = "CareSync AI - Intelligent Healthcare Orchestration & Queue Management System API"
    
    # MongoDB
    MONGODB_URI: str = os.getenv(
        "MONGODB_URI",
        "mongodb+srv://webcoder45_db_user:dbhOrbYc9wTVejKx@cluster0.tswfkmt.mongodb.net/?retryWrites=true&w=majority"
    )
    DB_NAME: str = os.getenv("DB_NAME", "caresync_ai")
    
    # JWT & Auth
    JWT_SECRET: str = os.getenv("JWT_SECRET", "caresync-ai-zeno-hackathon-secret-jwt-key-2026-secure")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", "10080")) # 7 days
    
    # Gemini AI
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    _raw_gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-flash-lite-latest")
    GEMINI_MODEL: str = "gemini-flash-lite-latest" if ("3.8" in _raw_gemini_model or not _raw_gemini_model) else _raw_gemini_model
    
    # Firebase
    FIREBASE_SERVICE_ACCOUNT_PATH: Optional[str] = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", None)
    FIREBASE_SERVICE_ACCOUNT_JSON: Optional[str] = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", None)
    FIREBASE_PROJECT_ID: Optional[str] = os.getenv("FIREBASE_PROJECT_ID", "zeno-fb90a")

    # Email & QR
    EMAIL_PROVIDER: str = os.getenv("EMAIL_PROVIDER", "smtp")
    SMTP_HOST: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: str = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")
    EMAIL_FROM_NAME: str = os.getenv("EMAIL_FROM_NAME", "CareSync AI")
    EMAIL_FROM_ADDRESS: str = os.getenv("EMAIL_FROM_ADDRESS", "no-reply@caresync.ai")
    APP_BASE_URL: str = os.getenv("APP_BASE_URL", "http://localhost:5173")
    QR_SIGNING_SECRET: str = os.getenv("QR_SIGNING_SECRET", "caresync-qr-hmac-secret-key-2026")
    
    # CORS
    _cors_raw: str = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000"
    )
    CORS_ORIGINS: List[str] = [origin.strip() for origin in _cors_raw.split(",") if origin.strip()]
    CORS_ORIGIN_REGEX: str = r"https://.*\.vercel\.app"
    
    # Server
    PORT: int = int(os.getenv("PORT", "8000"))

settings = Settings()
