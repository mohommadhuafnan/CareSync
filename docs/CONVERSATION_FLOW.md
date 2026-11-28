# CareSync AI - Conversational Booking Architecture & Flow

Team: **ZENO** | Hackathon PS-05: *Reducing Hospital Waiting Times*

---

## 1. High-Level Architecture & Deterministic State Machine

In CareSync AI, the **backend state machine determines the next step, not the LLM**. The LLM (Google Gemini) performs structured entity extraction and generates natural phrasing, but conversational progression, priority sequencing, slot validation, and state persistence are strictly executed by deterministic Python logic against MongoDB Atlas.

```mermaid
stateDiagram-v2
    [*] --> collecting: Patient sends initial message
    
    state collecting {
        [*] --> CheckSpecialty
        CheckSpecialty --> CheckDate: Specialty Known
        CheckDate --> CheckPeriod: Date Known
        CheckPeriod --> [*]: Period Known
    }
    
    collecting --> options: Specialty, Date & Period set
    
    state options {
        [*] --> PresentDoctors
        PresentDoctors --> SelectDoctor: Doctor picked
        SelectDoctor --> PresentSlots: Fetch available slots
        PresentSlots --> SelectSlot: Slot chosen
        SelectSlot --> [*]: Slot & Who-for set
    }
    
    options --> quote: Slot selected
    
    state quote {
        [*] --> CalculateItemizedQuote
        CalculateItemizedQuote --> AcknowledgeQuote: Patient accepts quote
        AcknowledgeQuote --> [*]
    }
    
    quote --> awaiting_confirmation: Quote acknowledged
    
    state awaiting_confirmation {
        [*] --> GenerateSummaryCard
        GenerateSummaryCard --> StorePendingAction: 15-min TTL created
        StorePendingAction --> AwaitingUserApproval: Wait for POST /ai/confirm
    }
    
    awaiting_confirmation --> booked: POST /ai/confirm (approve: true)
    awaiting_confirmation --> collecting: Decline or Change requested
    collecting --> cancelled: Patient types "cancel" or "start over"
    options --> cancelled: Patient types "cancel" or "start over"
    
    booked --> [*]: Push WebSocket event & notifications
```

---

## 2. Priority Question Sequencing

When one or more booking fields are missing, the backend always queries in this strict priority order:

1. **`specialty`**: If unknown, asks symptoms or required specialty.  
   *Quick replies*: `["Cardiology", "Dermatology", "Pediatrics", "General Medicine"]`
2. **`date`**: Resolves "today", "tomorrow", or ISO dates relative to server time.  
   *Quick replies*: `["Today", "Tomorrow", "In 2 days"]`
3. **`period`**: Identifies clinic timing (`morning`, `afternoon`, `evening`).  
   *Quick replies*: `["Morning", "Afternoon", "Evening"]`
4. **Doctor Selection (`stage: options`)**: Queries `DoctorDiscoveryAgent`, ranks doctors by rating and fee, returns doctor cards.  
   *Quick replies*: Doctor names (e.g. `["Dr. Anura Bandara", "Dr. Nishantha Silva"]`)
5. **Slot Selection (`stage: options`)**: Queries `SmartSchedulingAgent`, verifies live slot availability in MongoDB, returns slot cards.  
   *If slot was taken*: Calls `findAlternativeSlots` and suggests Standby Waiting List.
6. **`booked_for`**: Identifies whether the booking is for `"self"` or `"family"` (requires consent).  
   *Quick replies*: `["Myself", "Family Member"]`
7. **`patient_name` & `phone`**: Pre-fills from authenticated user profile and confirms.
8. **Itemized Quote (`stage: quote`)**: Queries `QuotationAgent` for DB-verified consultation fee, hospital fee, and platform fee.
9. **Final Summary & Approval (`stage: awaiting_confirmation`)**: Shows summary card, creates `pending_action` in MongoDB with 15-minute TTL.  
   *Booking executes ONLY after explicit `POST /api/ai/confirm`.*

---

## 3. End-to-End Example Transcript

### Turn 1: Patient Initiates
> **Patient**: *"I need to see a doctor"*  
> **Assistant**: *"What type of specialist do you need to see, or what symptoms are you experiencing?"*  
> **Session**: `stage: collecting`, `missing: [specialty, date, doctor_id, slot_id, quote_acknowledged]`, `progress: 15%`  
> **Quick Replies**: `["Cardiology", "Dermatology", "Pediatrics", "General Medicine"]`

### Turn 2: Specialty Specified
> **Patient**: *"I need a cardiologist"*  
> **Assistant**: *"For what date would you like to schedule your Cardiology consultation?"*  
> **Session**: `specialty: Cardiology`, `stage: collecting`, `missing: [date, doctor_id, slot_id, quote_acknowledged]`, `progress: 30%`  
> **Quick Replies**: `["Today", "Tomorrow", "In 2 days"]`

### Turn 3: Date Specified
> **Patient**: *"Tomorrow morning"*  
> **Assistant**: *"Here are the top-rated Cardiology specialists available. Which doctor would you like to consult?"*  
> **Cards**:  
> - `Dr. Anura Bandara` (Medora Central Hospital, Rating: 4.9, Fee: LKR 3,500)  
> - `Dr. Nishantha Silva` (Kandy Private Hospital, Rating: 4.8, Fee: LKR 3,800)  
> **Session**: `date: 2026-11-29`, `period: morning`, `stage: options`, `missing: [doctor_id, slot_id, quote_acknowledged]`, `progress: 55%`  
> **Quick Replies**: `["Dr. Anura Bandara", "Dr. Nishantha Silva"]`

### Turn 4: Doctor Selected
> **Patient**: *"Dr. Anura Bandara"*  
> **Assistant**: *"Available time slots for Dr. Anura Bandara on 2026-11-29 (morning):"*  
> **Cards**:  
> - `09:00 - 09:30` (Slot: `slot-doc-1-2026-11-29-1`)  
> - `09:30 - 10:00` (Slot: `slot-doc-1-2026-11-29-2`)  
> **Session**: `doctor_id: doc-1`, `stage: options`, `missing: [slot_id, quote_acknowledged]`, `progress: 70%`  
> **Quick Replies**: `["09:00", "09:30", "10:00"]`

### Turn 5: Slot Picked
> **Patient**: *"09:00"*  
> **Assistant**: *"Here is your itemized consultation quotation (Total Known: LKR 4,750). Please review and confirm to proceed with booking."*  
> **Cards**:  
> - Itemized Quote Card: Doctor Fee (LKR 3,500), Hospital Fee (LKR 1,000), Digital Booking (LKR 250), Diagnostics (To be confirmed at hospital).  
> **Session**: `slot_id: slot-doc-1-2026-11-29-1`, `stage: quote`, `missing: [quote_acknowledged]`, `progress: 85%`  
> **Quick Replies**: `["Yes, I accept the quote", "Change Doctor", "Cancel"]`

### Turn 6: Quote Acknowledged
> **Patient**: *"Yes, I accept the quote"*  
> **Assistant**: *"Please review your booking summary for Dr. Anura Bandara on 2026-11-29. Ready to confirm your appointment?"*  
> **Cards**: Full Summary Card (Doctor, Hospital, Date, Time, Patient, Phone, Fee: LKR 4,750).  
> **Pending Action Created**: `action_id: act-book-78a9c0`, `type: book`, `expires_in: 15 min`.  
> **Session**: `stage: awaiting_confirmation`, `missing: []`, `progress: 95%`  
> **Quick Replies**: `["Confirm Booking", "Change Date", "Cancel"]`

### Turn 7: Human-in-the-Loop Confirmation
> **Action**: `POST /api/ai/confirm { "action_id": "act-book-78a9c0", "approve": true }`  
> **Result**:  
> - Slot status atomically updated to `booked`.  
> - Token # assigned (`#1`).  
> - Queue estimated wait calculated (`0 min`, position `1`).  
> - Audit log recorded in MongoDB.  
> - In-app notification and real-time WebSocket event pushed to patient.  
> - Instructions returned:  
>   1. *"Arrive 15 minutes before your expected time."*  
>   2. *"Bring your national ID and any physical referral letters or prior lab reports."*  
>   3. *"Preparation notes: Standard clinical consultation. No fasting required."*  
>   4. *"How to cancel or reschedule: Simply message the AI assistant anytime or visit 'My Appointments'."*  
>   5. *"You will get a live alert if the doctor runs late."*  
> **Session Stage**: `booked` (100% complete).
