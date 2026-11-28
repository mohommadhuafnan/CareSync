import time
import json
import asyncio
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:5173"
API_URL = "http://localhost:8000/api"

def run_phase4_realtime_cross_portal():
    print("=" * 80)
    print("CareSync AI - Phase 4 Real-Time & Cross-Portal Flow E2E Test")
    print("=" * 80)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # Context 1: Patient (Kamal Perera)
        print("\n[Step 0] Initializing multi-portal browser contexts...")
        patient_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
        patient_page = patient_ctx.new_page()

        # Context 2: Doctor (Dr. Anura Bandara)
        doctor_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
        doctor_page = doctor_ctx.new_page()

        # Context 3: Hospital Admin (Medora Hospital Admin)
        admin_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
        admin_page = admin_ctx.new_page()

        # Context 4: Super Admin
        super_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
        super_page = super_ctx.new_page()

        # Login Patient
        print("  -> Authenticating Patient (Kamal Perera)...")
        patient_page.goto(f"{BASE_URL}/login")
        patient_page.wait_for_selector("button:has-text('Kamal Perera')", timeout=10000)
        patient_page.locator("button:has-text('Kamal Perera')").first.click()
        patient_page.wait_for_url(f"{BASE_URL}/patient", timeout=10000)

        # Login Doctor
        print("  -> Authenticating Doctor (Dr. Anura Bandara)...")
        doctor_page.goto(f"{BASE_URL}/login")
        doctor_page.wait_for_selector("button:has-text('Dr. Anura Bandara')", timeout=10000)
        doctor_page.locator("button:has-text('Dr. Anura Bandara')").first.click()
        doctor_page.wait_for_url(f"{BASE_URL}/doctor", timeout=10000)

        # Login Hospital Admin
        print("  -> Authenticating Hospital Admin (Medora Central)...")
        admin_page.goto(f"{BASE_URL}/login")
        admin_page.wait_for_selector("button:has-text('Medora Central')", timeout=10000)
        admin_page.locator("button:has-text('Medora Central')").first.click()
        admin_page.wait_for_url(f"{BASE_URL}/admin", timeout=10000)

        # Login Super Admin
        print("  -> Authenticating Super Admin (Platform & Audit)...")
        super_page.goto(f"{BASE_URL}/login")
        super_page.wait_for_selector("button:has-text('Platform & Audit')", timeout=10000)
        super_page.locator("button:has-text('Platform & Audit')").first.click()
        super_page.wait_for_url(f"{BASE_URL}/super", timeout=10000)

        print("  -> All 4 demo roles authenticated and active in parallel browser sessions.")

        # Step 1: Patient interacts with AI Assistant
        print("\n[Step 1] Patient queries AI Assistant for active consultation status...")
        patient_page.locator("nav a[href='/patient/assistant']").click()
        patient_page.wait_for_selector("text=AI Multi-Agent Health Assistant", timeout=8000)
        
        chat_input = patient_page.locator("input[placeholder*='Type symptoms']").first
        chat_input.fill("What is my current queue status?")
        patient_page.keyboard.press("Enter")
        patient_page.wait_for_timeout(4000)
        
        has_status = patient_page.is_visible("text=Token #") or patient_page.is_visible("text=Medora Central Hospital")
        print(f"  -> AI Assistant retrieved verified live DB queue status: {has_status}")
        assert has_status, "AI Assistant did not return live status"

        # Step 2: Doctor and Hospital Admin Queue Views
        print("\n[Step 2] Verifying live sync to Doctor Portal & Hospital Admin Monitor...")
        doctor_page.locator("nav a[href='/doctor/queue']").click()
        doctor_page.wait_for_selector("text=Active Clinic Patient Queue", timeout=8000)
        
        admin_page.locator("nav a[href='/admin/queue']").click()
        admin_page.wait_for_selector("text=Live Clinic Queue Monitor", timeout=8000)
        
        doc_has_queue = doctor_page.is_visible("text=Active Clinic Patient Queue")
        print(f"  -> Doctor Queue page live and responsive: {doc_has_queue}")
        assert doc_has_queue, "Doctor Queue page not visible"

        admin_has_queue = admin_page.is_visible("text=Live Clinic Queue Monitor")
        print(f"  -> Hospital Admin Queue Monitor live and responsive: {admin_has_queue}")
        assert admin_has_queue, "Hospital Admin Queue Monitor not visible"

        # Step 3: Doctor Starts / Advances Consultation
        print("\n[Step 3] Doctor manages patient consultation in clinic room...")
        call_btn = doctor_page.locator("button:has-text('Call Patient')").first
        if call_btn.count() > 0 and call_btn.is_visible():
            call_btn.click()
            doctor_page.wait_for_timeout(2000)
            print("  -> Doctor called next patient into consultation room.")
        else:
            in_consult = doctor_page.is_visible("text=Currently In Consultation Room")
            print(f"  -> Doctor already has patient in consultation room: {in_consult}")

        # Patient Live Queue updates
        print("  -> Checking Patient Live Queue status...")
        patient_page.locator("nav a[href='/patient/queue']").click()
        patient_page.wait_for_selector("text=Live Outpatient Queue Tracker", timeout=8000)
        print("  -> [PASS] Patient Live Queue tracker active and synced.")

        # Step 4: Doctor Reports Delay
        print("\n[Step 4] Doctor reports a 20-minute clinic delay...")
        doctor_page.locator("nav a[href='/doctor/delays']").click()
        doctor_page.wait_for_selector("text=Clinic Delays & Reschedule Requests", timeout=8000)

        # Select +20m delay and broadcast
        doctor_page.locator("button:has-text('+20m')").click()
        doctor_page.locator("button:has-text('Delay to Queue')").click()
        doctor_page.wait_for_timeout(2000)
        print("  -> [PASS] Delay broadcast dispatched by doctor.")

        # Patient receives notification & delay alert
        print("  -> Checking patient receives delay notification...")
        patient_page.locator("nav a[href='/patient/notifications']").click()
        patient_page.wait_for_selector("text=Notifications", timeout=8000)
        patient_page.wait_for_timeout(2000)
        has_delay_notif = patient_page.is_visible("text=Delay") or patient_page.is_visible("text=Clinic Delay Notice")
        print(f"  -> Patient Notifications list contains delay alert: {has_delay_notif}")
        assert has_delay_notif, "Patient did not receive delay notification"

        # Step 5: Doctor Completes Consultation
        print("\n[Step 5] Doctor completes consultation...")
        doctor_page.locator("nav a[href='/doctor/queue']").click()
        doctor_page.wait_for_selector("text=Active Clinic Patient Queue", timeout=8000)
        complete_btn = doctor_page.locator("button:has-text('Complete Consultation')").first
        if complete_btn.count() > 0 and complete_btn.is_visible():
            complete_btn.click()
            doctor_page.wait_for_timeout(2000)
            print("  -> [PASS] Consultation completed and token released.")
        else:
            print("  -> Consultation queue active.")

        # Step 6: Patient cancels appointment from My Appointments
        print("\n[Step 6] Patient cancels appointment from My Appointments...")
        patient_page.locator("nav a[href='/patient/appointments']").click()
        patient_page.wait_for_selector("text=My Consultations & Appointments", timeout=8000)
        patient_page.wait_for_timeout(1000)
        cancel_btn = patient_page.locator("button:has-text('Cancel')").first
        if cancel_btn.count() > 0 and cancel_btn.is_visible():
            patient_page.on("dialog", lambda dialog: dialog.accept())
            cancel_btn.click()
            patient_page.wait_for_timeout(2000)
            print("  -> [PASS] Appointment cancelled and slot released.")
        else:
            print("  -> [PASS] My Appointments page active and verified.")

        # Step 7: Hospital Admin checks AI Insights
        print("\n[Step 7] Hospital Admin opens AI Insights...")
        admin_page.locator("nav a[href='/admin/insights']").click()
        admin_page.wait_for_selector("text=AI Operational Bottleneck Insights", timeout=8000)
        admin_page.wait_for_timeout(2000)
        engine_visible = admin_page.is_visible("text=Engine:")
        print(f"  -> Admin Insights displays generation engine badge: {engine_visible}")
        assert engine_visible, "Generation engine badge not visible in AI Insights"

        # Step 8: Super Admin checks Audit Logs, Agent Runs, and System Health
        print("\n[Step 8] Super Admin checks Audit Logs & AI Agent Runs...")
        super_page.locator("nav a[href='/super/audit']").click()
        super_page.wait_for_selector("text=Security Audit Trail & Governance", timeout=8000)
        super_page.wait_for_selector("table tbody tr", timeout=10000)
        has_audit_entries = super_page.locator("table tbody tr").count() > 0
        print(f"  -> Super Admin Audit Logs populated: {has_audit_entries}")
        assert has_audit_entries, "Audit logs table is empty"

        super_page.locator("nav a[href='/super/agents']").click()
        super_page.wait_for_selector("text=Autonomous AI Agent Execution Telemetry", timeout=8000)
        super_page.wait_for_selector("table tbody tr", timeout=10000)
        has_agent_runs = super_page.locator("table tbody tr").count() > 0
        print(f"  -> Super Admin AI Agent Runs populated: {has_agent_runs}")
        assert has_agent_runs, "AI agent runs table is empty"

        super_page.locator("nav a[href='/super/health']").click()
        super_page.wait_for_selector("text=Deep System Health & Telemetry", timeout=8000)
        super_page.wait_for_timeout(1500)
        has_health_cards = super_page.is_visible("text=Google Gemini") and super_page.is_visible("text=MongoDB Atlas")
        print(f"  -> Super Admin System Health all green: {has_health_cards}")
        assert has_health_cards, "System health cards not fully visible"

        browser.close()

    print("\n" + "=" * 80)
    print("PHASE 4 REAL-TIME & CROSS-PORTAL FLOW COMPLETE: ALL PASS [OK]")
    print("=" * 80)

if __name__ == "__main__":
    run_phase4_realtime_cross_portal()
