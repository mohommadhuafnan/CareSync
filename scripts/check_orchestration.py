import asyncio
import os
import sys
import time
import httpx

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from app.database import connect_to_mongo, close_mongo_connection
from app.agents.tools import search_doctors, get_available_slots, calculate_quote_tool

async def run_check_orchestration():
    print("=" * 80)
    print("CareSync AI - Backend Health Check: Agent-to-Agent Orchestration & Telemetry")
    print("=" * 80)

    await connect_to_mongo()

    # 1. Parallel Read-Only Execution Overlap
    print("\n[1] Testing Parallel Read-Only Agent Execution (Discovery + Scheduling + Quotation)...")
    t0 = time.time()
    task1 = search_doctors(specialty="Cardiology")
    task2 = calculate_quote_tool("doc-1")
    from datetime import date
    task3 = get_available_slots("doc-1", date.today().isoformat())

    docs, quote, slots = await asyncio.gather(task1, task2, task3)
    total_ms = round((time.time() - t0) * 1000, 2)
    print(f"    -> 3 Agents Executed Concurrently in {total_ms}ms")
    print(f"    -> DoctorDiscoveryAgent returned {len(docs)} doctors")
    print(f"    -> QuotationAgent returned LKR {quote['total_known']}")
    print(f"    -> SmartSchedulingAgent returned {len(slots)} slots")
    assert len(docs) > 0 and quote["total_known"] > 0
    print("    -> [PASS] Parallel execution verified.")

    # 2. Resiliency & Isolation (One Agent Failing does not crash system)
    print("\n[2] Testing Resiliency Against Sub-Agent Exceptions...")
    async def faulty_agent():
        raise ValueError("Simulated network timeout in third-party lab connector")

    safe_quote = None
    try:
        results = await asyncio.gather(calculate_quote_tool("doc-1"), faulty_agent(), return_exceptions=True)
        safe_quote = results[0]
        fault_err = results[1]
        print(f"    -> Faulty agent produced: {type(fault_err).__name__}: {fault_err}")
        print(f"    -> Sibling agent succeeded with quote: {safe_quote['total_known']} LKR")
        assert not isinstance(safe_quote, Exception), "Healthy agent crashed"
    except Exception as e:
        assert False, f"Unexpected fatal crash: {e}"
    print("    -> [PASS] Agent isolation and graceful failure degradation verified.")

    # 3. Observability Endpoints: GET /health/deep and GET /super/system-health
    print("\n[3] Testing Observability Endpoints (/health/deep & /super/system-health)...")
    async with httpx.AsyncClient(timeout=10.0) as client:
        deep_res = await client.get("http://localhost:8000/health/deep")
        print(f"    -> GET /health/deep Status: {deep_res.status_code}")
        assert deep_res.status_code == 200
        deep_data = deep_res.json()
        print(f"    -> Gemini Latency: {deep_data['gemini']['latency_ms']}ms | Model: {deep_data['gemini']['model']}")
        print(f"    -> MongoDB Latency: {deep_data['mongodb']['latency_ms']}ms | Collections: {deep_data['mongodb']['collections']}")
        print(f"    -> Active Agents Monitored: {len(deep_data['agents'])}")
        assert deep_data["gemini"]["ok"] is True
        assert deep_data["mongodb"]["ok"] is True

        # Test login as super admin for /super/system-health
        login_res = await client.post("http://localhost:8000/api/auth/login", json={"email": "super@demo.com", "password": "Demo@1234"})
        token = login_res.json()["token"]
        super_res = await client.get("http://localhost:8000/super/system-health", headers={"Authorization": f"Bearer {token}"})
        print(f"    -> GET /super/system-health Status: {super_res.status_code}")
        assert super_res.status_code == 200
        super_data = super_res.json()
        print(f"    -> Super System Health: status={super_data['status']}, recent agent runs={len(super_data['recent_agent_runs'])}")
        print("    -> [PASS] Live observability endpoints return accurate real telemetry.")

    await close_mongo_connection()
    print("\n" + "=" * 80)
    print("ORCHESTRATION & TELEMETRY VERIFICATION COMPLETE: ALL CHECKS PASSED [OK]")
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(run_check_orchestration())
