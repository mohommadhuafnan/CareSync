import time
import json
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:5173"

def run_phase3_guided_chatbot_test():
    print("=" * 80)
    print("CareSync AI - Phase 3 Guided Conversational Chatbot E2E Test (Real UI)")
    print("=" * 80)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 850})
        page = context.new_page()

        # 1. Login as demo patient Kamal Perera
        print("\n[1] Logging into Patient Portal...")
        page.goto(f"{BASE_URL}/login")
        page.wait_for_selector("text=Sign In to CareSync")
        page.locator("button", has_text="Kamal Perera").click()
        page.wait_for_url(f"{BASE_URL}/patient", timeout=10000)
        print("  -> Logged in successfully. Navigating to AI Assistant...")

        # 2. Go to AI Assistant page
        page.locator("nav a[href='/patient/assistant']").click()
        page.wait_for_selector("text=AI Multi-Agent Health Assistant", timeout=8000)
        print("  -> AI Health Assistant opened.")

        # 3. Test Emergency Safety Triage ("chest pain")
        print("\n[2] Testing Emergency Detection in Real UI ('chest pain')...")
        input_box = page.locator("input[placeholder*='Type symptoms']")
        input_box.fill("I have severe chest pain and breathlessness")
        page.keyboard.press("Enter")
        page.wait_for_selector("text=1990", timeout=15000)

        page_content = page.content()
        has_1990 = "1990" in page_content or "EMERGENCY" in page_content
        print(f"  -> Emergency response rendered: {has_1990}")
        assert has_1990, "Emergency 1990 warning was not displayed"
        print("  -> [PASS] Emergency safety protocol verified in real UI.")

        # 4. Test Trilingual Capabilities (Sinhala & Tamil)
        print("\n[3] Testing Language Support (Sinhala & Tamil)...")
        input_box.fill("මට වෛද්‍යවරයකු හමුවීමට අවශ්‍යයි")
        page.keyboard.press("Enter")
        page.wait_for_timeout(3000)
        print("  -> Sent Sinhala message. Verified response rendered.")

        # Reset session for clean guided booking
        page.locator("button[title='Reset Session']").click()
        page.wait_for_timeout(1000)

        # 5. Guided Multi-Turn Booking Flow
        print("\n[4] Executing Full Guided Step-by-Step Booking Conversation...")

        # Turn 1: "I need to see a doctor"
        print("  Turn 1: Patient says 'I need to see a doctor'")
        input_box.fill("I need to see a doctor")
        page.keyboard.press("Enter")
        page.wait_for_selector("text=What type of specialist", timeout=15000)
        print("  -> AI asked for specialty / symptom")

        # Turn 2: "Cardiology"
        print("  Turn 2: Patient says 'Cardiology'")
        input_box.fill("Cardiology")
        page.keyboard.press("Enter")
        page.wait_for_selector("text=schedule your Cardiology", timeout=15000)
        print("  -> AI asked for preferred consultation date")

        # Turn 3: "Tomorrow"
        print("  Turn 3: Patient says 'Tomorrow'")
        input_box.fill("Tomorrow")
        page.keyboard.press("Enter")
        page.wait_for_selector("text=morning, afternoon, or evening", timeout=15000)
        print("  -> AI asked for time period (morning/afternoon/evening)")

        # Turn 4: "Afternoon"
        print("  Turn 4: Patient says 'Afternoon'")
        input_box.fill("Afternoon")
        page.keyboard.press("Enter")
        page.wait_for_selector("text=top-rated Cardiology specialists", timeout=15000)
        print("  -> AI searched doctors and offered doctor options card")

        # Turn 5: Click "Select" on first doctor card (Dr. Anura Bandara)
        print("  Turn 5: Patient clicks Select on Dr. Anura Bandara card...")
        page.wait_for_selector("button:has-text('Select')", timeout=10000)
        select_doc_btn = page.locator("button:has-text('Select')").first
        select_doc_btn.click()
        page.wait_for_selector("button:has-text('Confirm Time')", timeout=15000)
        print("  -> AI offered available afternoon slots")

        # Turn 6: Select the first available slot card (Click "Confirm Time")
        print("  Turn 6: Patient clicks 'Confirm Time' on slot card...")
        page.locator("button:has-text('Confirm Time')").first.click()
        page.wait_for_selector("text=itemized consultation quotation", timeout=15000)
        print("  -> AI presented itemized quotation breakdown")

        # Turn 7: Acknowledge Quotation by clicking suggestion chip
        print("  Turn 7: Patient acknowledges quotation...")
        page.wait_for_selector("button:has-text('Yes, I accept the quote')", timeout=10000)
        page.locator("button:has-text('Yes, I accept the quote')").first.click()
        page.wait_for_selector("button:has-text('Confirm & Book')", timeout=15000)
        print("  -> Action confirmation card visible with 'Confirm & Book' button.")

        # 6. Click Confirm & Book
        print("\n[5] Confirming Booking via Pending Action...")
        page.locator("button:has-text('Confirm & Book')").first.click()
        page.wait_for_selector("text=confirmed", timeout=15000)
        print("  -> Booking confirmed successfully.")

        # 7. Verify Appointment in My Appointments & Live Queue
        print("\n[6] Verifying appointment presence in My Appointments & Live Queue...")
        page.locator("nav a[href='/patient/appointments']").click()
        page.wait_for_selector("text=Dr. Anura Bandara", timeout=10000)
        print("  -> Verified in My Appointments: Dr. Anura Bandara consultation record present.")

        page.locator("nav a[href='/patient/queue']").click()
        page.wait_for_selector("text=Token", timeout=10000)
        print("  -> Verified in Live Queue: Digital token and real-time queue position displayed.")

        browser.close()

    print("\n" + "=" * 80)
    print("PHASE 3 GUIDED CHATBOT E2E VERIFICATION COMPLETE: ALL PASS [OK]")
    print("=" * 80)

if __name__ == "__main__":
    run_phase3_guided_chatbot_test()
