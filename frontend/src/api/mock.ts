import {
  User,
  Hospital,
  Doctor,
  Slot,
  Appointment,
  DoctorStats,
  AdminDashboardData,
  AdminInsightsResponse,
  SuperStatsResponse,
  AIChatResponse,
  AIUploadResponse,
} from '@/types';

// Mock Hospitals based on real Asiri Hospital Network
export const MOCK_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-1',
    name: 'Asiri Central Hospital',
    city: 'Colombo 10',
    address: 'No 114, Norris Canal Road, Colombo 10',
    phone: '+94 11 466 5500',
    beds: 260,
    emergencyHotline: '1313',
  },
  {
    id: 'hosp-2',
    name: 'Asiri Surgical Hospital',
    city: 'Colombo 05',
    address: 'No 21, Kirimandala Mawatha, Narahenpita',
    phone: '+94 11 452 4400',
    beds: 170,
    emergencyHotline: '1313',
  },
  {
    id: 'hosp-3',
    name: 'Asiri Medical Hospital',
    city: 'Colombo 05',
    address: 'No 181, Kirula Road, Narahenpita',
    phone: '+94 11 452 3300',
    beds: 145,
    emergencyHotline: '1313',
  },
  {
    id: 'hosp-4',
    name: 'Asiri Hospital Kandy',
    city: 'Kandy',
    address: 'No 907, Peradeniya Road, Kandy',
    phone: '+94 81 452 8800',
    beds: 120,
    emergencyHotline: '1313',
  },
  {
    id: 'hosp-5',
    name: 'Asiri Hospital Galle',
    city: 'Galle',
    address: 'No 10, Wakwella Road, Galle',
    phone: '+94 91 464 0640',
    beds: 90,
    emergencyHotline: '1313',
  },
];

export const MOCK_SPECIALTIES = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Dermatology',
  'Pediatrics',
  'Oncology',
  'Nephrology',
  'Gastroenterology',
  'General Surgery',
  'Obstetrics & Gynecology',
];

// Mock Doctors with authentic Asiri credentials
export const MOCK_DOCTORS: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Anura Bandara',
    specialty: 'Cardiology',
    qualifications: ['MBBS (Col)', 'MD (Med)', 'MRCP (UK)', 'FRCP (Edin)'],
    hospital: {
      id: 'hosp-1',
      name: 'Asiri Central Hospital',
      city: 'Colombo 10',
    },
    fee: 4500,
    rating: 4.9,
    experience_years: 18,
    languages: ['English', 'Sinhala'],
    bio: 'Senior Consultant Cardiologist and Interventionalist at Asiri Central Heart Centre with over 5,000 successful procedures.',
    available_today: true,
    next_slot: '04:30 PM Today',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'doc-2',
    name: 'Dr. Niroshan Lokunarangoda',
    specialty: 'Cardiology',
    qualifications: ['MBBS', 'MD (Cardiology)', 'FSCAI (USA)'],
    hospital: {
      id: 'hosp-2',
      name: 'Asiri Surgical Hospital',
      city: 'Colombo 05',
    },
    fee: 4000,
    rating: 4.8,
    experience_years: 15,
    languages: ['English', 'Sinhala'],
    bio: 'Specialist in coronary angioplasty, pacemaker implantation, and non-invasive cardiovascular therapeutics.',
    available_today: true,
    next_slot: '05:45 PM Today',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'doc-3',
    name: 'Dr. Dilani Jayasinghe',
    specialty: 'Dermatology',
    qualifications: ['MBBS (Col)', 'MD (Dermatology)', 'FAD (UK)'],
    hospital: {
      id: 'hosp-1',
      name: 'Asiri Central Hospital',
      city: 'Colombo 10',
    },
    fee: 3500,
    rating: 4.95,
    experience_years: 12,
    languages: ['English', 'Sinhala'],
    bio: 'Renowned consultant dermatologist focusing on cosmetic dermatology, pediatric skin conditions, and eczema management.',
    available_today: true,
    next_slot: '03:15 PM Today',
    image: 'https://images.unsplash.com/photo-1594824813589-9a2cf95e5482?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'doc-4',
    name: 'Dr. Sivaranjan Coomaraswamy',
    specialty: 'Neurology',
    qualifications: ['MBBS', 'MD', 'MRCP (UK)', 'Fellow in Stroke Care (Melbourne)'],
    hospital: {
      id: 'hosp-1',
      name: 'Asiri Central Hospital',
      city: 'Colombo 10',
    },
    fee: 5000,
    rating: 4.85,
    experience_years: 22,
    languages: ['English', 'Tamil', 'Sinhala'],
    bio: 'Lead Neurologist at Asiri Stroke Center, specializing in neurodegenerative diseases, migraines, and acute stroke thrombolysis.',
    available_today: false,
    next_slot: '09:00 AM Tomorrow',
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'doc-5',
    name: 'Dr. Kanchana Perera',
    specialty: 'Pediatrics',
    qualifications: ['MBBS', 'DCH', 'MD (Pediatrics)'],
    hospital: {
      id: 'hosp-3',
      name: 'Asiri Medical Hospital',
      city: 'Colombo 05',
    },
    fee: 3200,
    rating: 4.9,
    experience_years: 14,
    languages: ['English', 'Sinhala'],
    bio: 'Dedicated pediatrician with special focus on newborn developmental screening and pediatric respiratory healthcare.',
    available_today: true,
    next_slot: '06:00 PM Today',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
  },
];

// Mock Slots
export const MOCK_SLOTS: Slot[] = [
  { id: 'slot-1', doctor_id: 'doc-1', date: '2026-11-28', start: '16:30', end: '16:45', status: 'available' },
  { id: 'slot-2', doctor_id: 'doc-1', date: '2026-11-28', start: '16:45', end: '17:00', status: 'booked' },
  { id: 'slot-3', doctor_id: 'doc-1', date: '2026-11-28', start: '17:00', end: '17:15', status: 'available' },
  { id: 'slot-4', doctor_id: 'doc-1', date: '2026-11-28', start: '17:15', end: '17:30', status: 'available' },
  { id: 'slot-5', doctor_id: 'doc-1', date: '2026-11-28', start: '17:30', end: '17:45', status: 'booked' },
  { id: 'slot-6', doctor_id: 'doc-1', date: '2026-11-28', start: '17:45', end: '18:00', status: 'blocked' },
];

// Mock Demo Users
export const MOCK_USERS: Record<string, User> = {
  patient: {
    id: 'usr-patient',
    name: 'Kamal Perera',
    email: 'patient@demo.com',
    role: 'patient',
    phone: '+94 77 123 4567',
  },
  doctor: {
    id: 'usr-doctor',
    name: 'Dr. Anura Bandara',
    email: 'doctor@demo.com',
    role: 'doctor',
    doctor_id: 'doc-1',
    hospital_id: 'hosp-1',
    phone: '+94 77 234 5678',
  },
  admin: {
    id: 'usr-admin',
    name: 'Asiri Admin (Central)',
    email: 'hospital@demo.com',
    role: 'admin',
    hospital_id: 'hosp-1',
    phone: '+94 11 466 5500',
  },
  super: {
    id: 'usr-super',
    name: 'ZENO Super Admin',
    email: 'super@demo.com',
    role: 'super',
    phone: '+94 71 999 8888',
  },
};

// Mock Appointments for Patient Kamal Perera
export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-101',
    token_no: 6,
    patient_id: 'usr-patient',
    patient_name: 'Kamal Perera',
    doctor: {
      id: 'doc-1',
      name: 'Dr. Anura Bandara',
      specialty: 'Cardiology',
    },
    hospital: {
      id: 'hosp-1',
      name: 'Asiri Central Hospital',
    },
    date: '2026-11-28',
    start: '16:30',
    end: '16:45',
    status: 'waiting',
    fee: 4500,
    booked_for: { type: 'self' },
    queue: { position: 2, est_wait_min: 14 },
    delay_min: 0,
    expected_time: '16:44',
  },
  {
    id: 'apt-102',
    token_no: 12,
    patient_id: 'usr-patient',
    patient_name: 'Kamal Perera',
    doctor: {
      id: 'doc-3',
      name: 'Dr. Dilani Jayasinghe',
      specialty: 'Dermatology',
    },
    hospital: {
      id: 'hosp-1',
      name: 'Asiri Central Hospital',
    },
    date: '2026-12-04',
    start: '15:15',
    end: '15:30',
    status: 'waiting',
    fee: 3500,
    booked_for: { type: 'self' },
    queue: { position: 5, est_wait_min: 40 },
    delay_min: 0,
    expected_time: '15:15',
  },
];

// Mock Doctor Stats
export const MOCK_DOCTOR_STATS: DoctorStats = {
  today_total: 18,
  completed: 8,
  waiting: 10,
  avg_consult_min: 8.4,
  weekly: [
    { day: 'Mon', count: 24 },
    { day: 'Tue', count: 28 },
    { day: 'Wed', count: 22 },
    { day: 'Thu', count: 30 },
    { day: 'Fri', count: 26 },
    { day: 'Sat', count: 18 },
    { day: 'Sun', count: 12 },
  ],
};

// Mock Hospital Admin Dashboard
export const MOCK_ADMIN_DASHBOARD: AdminDashboardData = {
  today_appointments: 142,
  avg_wait_min: 16.5,
  active_doctors: 24,
  congestion: 'medium',
  hourly_load: [
    { hour: '08:00', count: 8 },
    { hour: '10:00', count: 22 },
    { hour: '12:00', count: 19 },
    { hour: '14:00', count: 31 },
    { hour: '16:00', count: 38 },
    { hour: '18:00', count: 24 },
  ],
  wait_by_dept: [
    { dept: 'Cardiology', avg_wait: 14.2 },
    { dept: 'Neurology', avg_wait: 21.0 },
    { dept: 'Orthopedics', avg_wait: 18.5 },
    { dept: 'Pediatrics', avg_wait: 11.0 },
    { dept: 'Dermatology', avg_wait: 9.8 },
  ],
  no_show_rate: 4.2,
};

// Mock AI Insights
export const MOCK_ADMIN_INSIGHTS: AdminInsightsResponse = {
  insights: [
    {
      title: 'Peak Congestion in Cardiology at 16:30',
      detail: 'Historical patient arrival clustering indicates potential 18-minute backlog.',
      severity: 'warning',
      recommendation: 'Auto-stagger check-ins via SMS by 10 minutes or activate Dr. Niroshan overflow slot.',
    },
    {
      title: 'Optimal Slot Utilization in Pediatrics',
      detail: 'Pediatric clinic achieved 96% on-time consultation rate today.',
      severity: 'info',
      recommendation: 'Standard slot duration (12m) is optimal; no adjustments required.',
    },
  ],
  generated_by: 'gemini',
};

// Mock Super Admin Stats
export const MOCK_SUPER_STATS: SuperStatsResponse = {
  total_hospitals: 5,
  total_doctors: 74,
  total_patients: 12450,
  total_appointments: 34890,
  revenue_lkr: 156800000,
};

// Mock AI Chat Assistant Generator
export function getMockAIResponse(message: string, language: string = 'en'): AIChatResponse {
  const lower = message.toLowerCase();

  if (lower.includes('cardio') || lower.includes('heart') || lower.includes('chest')) {
    return {
      conversation_id: 'conv-' + Date.now(),
      reply:
        language === 'si'
          ? 'අසිරි සෙන්ට්‍රල් රෝහලේ ජ්‍යෙෂ්ඨ හෘද රෝග විශේෂඥ වෛද්‍ය අනුර බණ්ඩාර මහතා අද පස්වරු 4:30 ට ලබා ගත හැක. පහත කාඩ්පතෙන් වේලාව තෝරා ගන්න.'
          : 'I found Dr. Anura Bandara (Senior Consultant Cardiologist at Asiri Central Hospital) available today at 04:30 PM. His consultation fee is Rs. 4,500 LKR.',
      agent_trace: [
        { agent: 'Master Orchestrator', tool: 'intent_classify', status: 'success', ms: 42 },
        { agent: 'Doctor Discovery Agent', tool: 'search_doctors_by_specialty', status: 'success', ms: 118 },
        { agent: 'Smart Scheduling Agent', tool: 'find_earliest_available_slot', status: 'success', ms: 89 },
        { agent: 'Quotation Agent', tool: 'calculate_itemized_estimate', status: 'success', ms: 64 },
      ],
      cards: [
        {
          type: 'doctor',
          data: MOCK_DOCTORS[0],
        },
        {
          type: 'quote',
          data: {
            doctor_id: 'doc-1',
            total_known: 4500,
            currency: 'LKR',
            items: [
              { label: 'Doctor Professional Fee', amount: 3500 },
              { label: 'Hospital Facility Fee', amount: 1000 },
              { label: 'ECG / Diagnostics', amount: null, note: 'To be confirmed at hospital' },
            ],
            disclaimer: 'Facility charges guaranteed. Diagnostics billed upon clinical evaluation.',
          },
        },
      ],
      pending_action: {
        action_id: 'act-' + Math.random().toString(36).substring(7),
        type: 'book',
        summary: 'Confirm booking with Dr. Anura Bandara at Asiri Central Hospital for today at 04:30 PM (Fee: Rs. 4,500 LKR)?',
        payload: {
          doctor_id: 'doc-1',
          slot_id: 'slot-1',
          date: '2026-11-28',
          start: '16:30',
        },
      },
    };
  }

  return {
    conversation_id: 'conv-' + Date.now(),
    reply:
      language === 'si'
        ? 'ආයුබෝවන්! මම CareSync AI සෞඛ්‍ය සහකරු වෙමි. මට ඔබට වෛද්‍යවරයකු සොයා ගැනීමට, වේලාවක් වෙන් කරවා ගැනීමට හෝ පොරොත්තු පෝලිම නිරීක්ෂණය කිරීමට උදවු කළ හැක.'
        : 'Hello! I am your CareSync AI Healthcare Coordinator for Asiri Hospital. I can help you find specialist doctors, secure immediate appointments, generate transparent quotations, and track your hospital queue in real-time.',
    agent_trace: [
      { agent: 'Master Orchestrator', tool: 'triage_query', status: 'success', ms: 38 },
      { agent: 'Notification Agent', tool: 'check_queue_alerts', status: 'success', ms: 45 },
    ],
    cards: [],
  };
}

export const MOCK_AI_UPLOAD_RESPONSE: AIUploadResponse = {
  suggested_specialty: 'Cardiology',
  summary: 'ECG report indicates sinus tachycardia with mild ST-T segment elevation. Clinical evaluation advised.',
  urgency_note: 'Non-emergency review recommended within 24-48 hours.',
  disclaimer: 'AI clinical triage only. Does not replace physical physician diagnosis.',
};


