import asyncio
import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from test_b1 import run_b1_verification
from test_b2 import run_b2_verification
from test_b3 import run_b3_verification
from test_conversational_booking import run_conversational_booking_tests as run_conversational_booking_verification
from test_b6_b7 import run_b6_b7_verification
from test_concurrency import run_concurrency_verification

async def run_master_test_suite():
    print("=" * 80)
    print("CareSync AI - FULL BACKEND MASTER TEST & VERIFICATION SUITE")
    print("Problem PS-05: Reducing Hospital Waiting Times")
    print("Stack: FastAPI + MongoDB Atlas + Google Gemini Multi-Agent System")
    print("=" * 80)

    suites = [
        ("Milestone B1: Setup, Atlas Connection, Auth & RBAC", run_b1_verification),
        ("Milestone B2: Public Catalog, Hospitals, Specialties, Doctors, Slots", run_b2_verification),
        ("Milestone B3: Quotation Engine, Atomic Booking, Queue Engine, WebSockets", run_b3_verification),
        ("Milestone B4 & B5: Multi-Agent AI Conversational Booking & Triage", run_conversational_booking_verification),
        ("Milestone B6 & B7: Doctor Portal, Hospital Admin, Super Admin, Waiting List & Family", run_b6_b7_verification),
        ("Milestone B8: 10-Agent Concurrency, Race Condition & Isolation Verification", run_concurrency_verification),
    ]

    passed = 0
    failed = 0

    for name, runner in suites:
        print("\n" + "#" * 80)
        print(f"RUNNING: {name}")
        print("#" * 80)
        try:
            await runner()
            passed += 1
            print(f"\n>>> [PASS] {name}")
        except Exception as e:
            failed += 1
            print(f"\n>>> [FAIL] {name}: {e}")
            import traceback
            traceback.print_exc()

    print("\n" + "=" * 80)
    print(f"MASTER SUITE EXECUTION SUMMARY: {passed} PASSED, {failed} FAILED (TOTAL: {len(suites)})")
    print("=" * 80)
    if failed > 0:
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(run_master_test_suite())
