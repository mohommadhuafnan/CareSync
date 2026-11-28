// CareSync AI TypeScript Types - Fully aligned with API Contract

export type UserRole = 'patient' | 'doctor' | 'hospital_admin' | 'super_admin' | 'admin' | 'super';

export function normalizeRole(role?: string | null): 'patient' | 'doctor' | 'hospital_admin' | 'super_admin' {
  if (!role) return 'patient';
  if (role === 'admin' || role === 'hospital_admin') return 'hospital_admin';
  if (role === 'super' || role === 'super_admin') return 'super_admin';
  if (role === 'doctor') return 'doctor';
  return 'patient';
}

export function rolePortalPath(role?: string | null): string {
  const norm = normalizeRole(role);
  switch (norm) {
    case 'doctor':
      return '/doctor';
    case 'hospital_admin':
      return '/admin';
    case 'super_admin':
      return '/super';
    case 'patient':
    default:
      return '/patient';
  }
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  hospital_id?: string | null;
  doctor_id?: string | null;
  phone?: string | null;
  photo_url?: string | null;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  city: string;
  address?: string;
  phone?: string;
  beds?: number;
  emergencyHotline?: string;
}

export interface DoctorHospitalRef {
  id: string;
  name: string;
  city: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualifications: string[];
  hospital: DoctorHospitalRef;
  fee: number;
  rating: number;
  experience_years: number;
  languages: string[];
  bio?: string;
  available_today: boolean;
  next_slot?: string;
  image?: string;
}

export interface Slot {
  id: string;
  doctor_id: string;
  date: string;
  start: string;
  end: string;
  status: 'available' | 'booked' | 'blocked';
}

export interface QuotationItem {
  label: string;
  amount?: number | null;
  note?: string | null;
}

export interface QuotationResponse {
  doctor_id: string;
  items: QuotationItem[];
  total_known: number;
  currency: string;
  disclaimer: string;
}

export interface BookedFor {
  type: 'self' | 'family';
  family_member_id?: string | null;
}

export interface QueueInfo {
  position: number;
  est_wait_min: number;
}

export interface Appointment {
  id: string;
  booking_ref?: string;
  token_no: number;
  patient_id: string;
  patient_name: string;
  doctor: {
    id: string;
    name: string;
    specialty: string;
  };
  hospital: {
    id: string;
    name: string;
  };
  date: string;
  start: string;
  end: string;
  status: 'waiting' | 'in_consultation' | 'completed' | 'cancelled' | 'checked_in';
  fee: number;
  booked_for: BookedFor;
  queue: QueueInfo;
  delay_min?: number;
  expected_time?: string;
  email_status?: 'sent' | 'failed' | 'pending';
}

export interface QueueStatusResponse {
  token_no: number;
  position: number;
  est_wait_min: number;
  status: 'waiting' | 'in_consultation' | 'completed' | 'cancelled';
  delay_min: number;
  expected_time: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  dob: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'queue_update' | 'delay' | 'slot_offer' | 'general' | 'appointment';
  is_read: boolean;
  payload?: Record<string, any>;
  created_at: string;
}

export interface DoctorStats {
  today_total: number;
  completed: number;
  waiting: number;
  avg_consult_min: number;
  weekly: Array<{
    day: string;
    count: number;
  }>;
}

export interface AdminDashboardData {
  today_appointments: number;
  avg_wait_min: number;
  active_doctors: number;
  congestion: 'low' | 'medium' | 'high';
  hourly_load: Array<{
    hour: string;
    count: number;
  }>;
  wait_by_dept: Array<{
    dept: string;
    avg_wait: number;
  }>;
  no_show_rate: number;
}

export interface AdminInsightItem {
  title: string;
  detail: string;
  severity: 'info' | 'warning' | 'critical';
  recommendation: string;
}

export interface AdminInsightsResponse {
  insights: AdminInsightItem[];
  generated_by: 'gemini' | 'rules';
}

export interface SuperStatsResponse {
  total_hospitals: number;
  total_doctors: number;
  total_patients: number;
  total_appointments: number;
  revenue_lkr: number;
}

export interface AgentTraceItem {
  agent: string;
  tool?: string;
  status: 'success' | 'error';
  ms: number;
}

export interface AICard {
  type: 'doctor' | 'slot' | 'quote' | 'referral' | 'summary';
  data: Record<string, any>;
}

export interface PendingAction {
  action_id: string;
  type: 'book' | 'cancel' | 'reschedule';
  summary: string;
  payload: Record<string, any>;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  agent_trace?: AgentTraceItem[];
  cards?: AICard[];
  pending_action?: PendingAction;
}

export interface AIChatResponse {
  conversation_id: string;
  reply: string;
  agent_trace: AgentTraceItem[];
  cards: AICard[];
  pending_action?: PendingAction | null;
}

export interface AIUploadResponse {
  suggested_specialty: string;
  summary: string;
  urgency_note: string;
  disclaimer: string;
}


