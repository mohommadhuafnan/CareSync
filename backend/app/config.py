import os
from typing import List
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
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
    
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
