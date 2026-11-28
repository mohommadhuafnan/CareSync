import asyncio
import os
import sys
import json
import time

# Ensure backend root is on path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

from app.config import settings
from app.services.gemini_service import (
    call_gemini,
    call_gemini_structured,
    call_gemini_with_tools,
    call_gemini_multimodal,
    fallback_regex_extract
)

async def check_gemini():
    print("=" * 70)
    print("CareSync AI - Backend Health Check: Google Gemini LLM")
    print("=" * 70)

    # 1. Model in use
    print(f"[1] Target Gemini Model: {settings.GEMINI_MODEL}")
    assert settings.GEMINI_MODEL in ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-1.5-flash"], "Unsupported model"
    print("    -> Model name verified.")

    # 2. Basic generation call
    print("\n[2] Testing Basic Gemini Call...")
    t0 = time.time()
    res = await call_gemini("Reply with exactly: 'CareSync AI is online.'")
    dt = round((time.time() - t0) * 1000, 2)
    print(f"    -> Response ({dt}ms): {res.strip()[:60]}")
    assert len(res) > 0, "Empty response from Gemini"

    # 3. Structured JSON output
    print("\n[3] Testing Structured JSON Output...")
    schema = {
        "type": "object",
        "properties": {
            "specialty": {"type": "string"},
            "urgency": {"type": "string"},
            "action": {"type": "string"}
        },
        "required": ["specialty", "urgency", "action"]
    }
    t0 = time.time()
    json_out = await call_gemini_structured(
        "Patient has acute chest pressure. Categorize specialty, urgency (routine/emergency), action.",
        schema
    )
    dt = round((time.time() - t0) * 1000, 2)
    print(f"    -> Structured Output ({dt}ms): {json.dumps(json_out)}")
    assert isinstance(json_out, dict) and "specialty" in json_out, "Failed structured JSON"

    # 4. Function calling
    print("\n[4] Testing Function Calling Tool Definition...")
    tools = [
        {
            "name": "search_doctors",
            "description": "Search available doctors by medical specialty",
            "parameters": {
                "type": "object",
                "properties": {
                    "specialty": {"type": "string", "description": "e.g. Cardiology"}
                },
                "required": ["specialty"]
            }
        }
    ]
    t0 = time.time()
    tool_call_res = await call_gemini_with_tools(
        "Find me a cardiologist tomorrow at Asiri Central",
        tools
    )
    dt = round((time.time() - t0) * 1000, 2)
    print(f"    -> Tool Calling Output ({dt}ms): {tool_call_res}")
    assert tool_call_res is not None, "Tool calling failed"

    # 5. Multimodal (Referral / Lab Report simulation)
    print("\n[5] Testing Multimodal Analysis...")
    dummy_pdf_bytes = b"%PDF-1.4 1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj 2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj xref 0 3 trailer << /Root 1 0 R >> %%EOF"
    t0 = time.time()
    mm_res = await call_gemini_multimodal(
        prompt="Analyze this simulated ECG report and provide clinical summary and urgency.",
        file_bytes=dummy_pdf_bytes,
        mime_type="application/pdf"
    )
    dt = round((time.time() - t0) * 1000, 2)
    print(f"    -> Multimodal Output ({dt}ms): {mm_res.get('summary', '')[:80]}...")
    assert "suggested_specialty" in mm_res or "summary" in mm_res, "Multimodal analysis failed"

    # 6. Fallback Parser Verification (Simulating Gemini Outage / Invalid Key)
    print("\n[6] Testing Deterministic Fallback Parser (Safety Resilience)...")
    fallback_res = fallback_regex_extract("I need an urgent appointment with a cardiologist tomorrow morning")
    print(f"    -> Fallback extracted: {fallback_res}")
    assert fallback_res.get("specialty") == "Cardiology", "Fallback parser specialty extraction failed"
    assert fallback_res.get("period") == "morning", "Fallback parser period extraction failed"

    print("\n" + "=" * 70)
    print("ALL GEMINI HEALTH CHECKS PASSED [OK]")
    print("=" * 70)

if __name__ == "__main__":
    asyncio.run(check_gemini())
