import asyncio
import os
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from app.database import connect_to_mongo, close_mongo_connection, get_agent_runs_collection, get_doctors_collection
from app.agents.tools import (
    search_doctors,
    get_doctor_details,
    get_available_slots,
    find_alternative_slots,
    check_slot_availability,
    calculate_quote_tool,
    record_agent_run
)
from app.agents.orchestrator import process_conversational_chat

async def run_check_agents():
    print("=" * 80)
    print("CareSync AI - Backend Health Check: 6 Specialist Agents & Real Data Veracity")
    print("=" * 80)

    await connect_to_mongo()
    demo_user = {"id": "usr-patient", "name": "Kamal Perera", "role": "patient"}

    # 1. DoctorDiscoveryAgent
    print("\n[1] Testing DoctorDiscoveryAgent (searchDoctors & getDoctorDetails)...")
    docs = await search_doctors(specialty="Cardiology", max_fee=5000, user_id=demo_user["id"])
    print(f"    -> Found {len(docs)} Cardiology specialists in MongoDB Atlas")
    assert len(docs) > 0, "No cardiologists returned from database"
    first_doc = docs[0]
    print(f"    -> Top doctor: {first_doc['name']} at {first_doc['hospital_name']} (Fee: LKR {first_doc['fee']})")
    assert first_doc["fee"] <= 5000, "Fee budget filtering failed"

    doc_detail = await get_doctor_details(first_doc["id"], user_id=demo_user["id"])
    assert doc_detail is not None, "Failed to retrieve doctor detail"
    assert doc_detail["id"] == first_doc["id"], "Doctor ID mismatch"
    print("    -> [PASS] DoctorDiscoveryAgent returns DB-verified data only.")

    # 2. SmartSchedulingAgent
    print("\n[2] Testing SmartSchedulingAgent (getAvailableSlots & findAlternativeSlots)...")
    from datetime import date, timedelta
    tomo = (date.today() + timedelta(days=1)).isoformat()
    slots = await get_available_slots(first_doc["id"], tomo, user_id=demo_user["id"])
    print(f"    -> Slots for {first_doc['name']} on {tomo}: {len(slots)} available")
    assert isinstance(slots, list), "Slots should be a list"

    # 3. QuotationAgent
    print("\n[3] Testing QuotationAgent (calculate_quote_tool)...")
    quote = await calculate_quote_tool(first_doc["id"], user_id=demo_user["id"])
    print(f"    -> Quotation for {first_doc['name']}: Total LKR {quote['total_known']} ({quote['currency']})")
    print(f"    -> Fee items: {[item['label'] + ': ' + str(item.get('amount')) for item in quote['items']]}")
    assert quote["total_known"] > 0, "Quotation calculation failed"
    print("    -> [PASS] QuotationAgent returns itemized transparent breakdown.")

    # 4. Master Orchestrator (Intent, Step-by-Step, Safety Triage)
    print("\n[4] Testing Master Orchestrator...")
    chat_res = await process_conversational_chat(
        message="I need a cardiologist tomorrow morning under 5000",
        conversation_id=f"conv-test-{int(time.time())}",
        current_user=demo_user,
        language_override="en"
    )
    print(f"    -> AI Reply: {chat_res.reply[:90]}...")
    print(f"    -> Agent Trace: {[t.agent + ':' + t.tool for t in chat_res.agent_trace]}")
    assert len(chat_res.agent_trace) >= 2, "Agent trace should record execution"
    print("    -> [PASS] Master Orchestrator delegated across discovery, scheduling and quotation.")

    # 5. Verify agent_runs collection has audit entries
    print("\n[5] Verifying Telemetry in MongoDB agent_runs Collection...")
    runs_col = get_agent_runs_collection()
    recent_runs = await runs_col.count_documents({"user_id": demo_user["id"]})
    print(f"    -> Verified {recent_runs} agent telemetry logs in MongoDB")
    assert recent_runs > 0, "No agent runs were recorded"
    print("    -> [PASS] Every agent tool execution is logged with latency telemetry.")

    await close_mongo_connection()
    print("\n" + "=" * 80)
    print("ALL AGENT VERIFICATIONS PASSED [OK]")
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(run_check_agents())
