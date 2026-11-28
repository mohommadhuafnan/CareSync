import {
  LayoutDashboard,
  Bot,
  Stethoscope,
  CalendarDays,
  Users,
  Bell,
  Clock,
  BarChart3,
  Building2,
  Sparkles,
  Sliders,
  ShieldCheck,
  Activity,
  UserCheck,
  AlertTriangle,
  HeartHandshake,
  HeartPulse,
  UserRound,
  LucideIcon,
} from 'lucide-react';
import { UserRole, normalizeRole } from '@/types';

export interface RouteItem {
  id: string;
  path: string;
  fullPath: string;
  label: string;
  icon: LucideIcon;
  highlight?: boolean;
  end?: boolean;
}

export const PATIENT_ROUTES: RouteItem[] = [
  { id: 'dashboard', path: '', fullPath: '/patient', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { id: 'assistant', path: 'assistant', fullPath: '/patient/assistant', label: 'AI Health Assistant', icon: Bot, highlight: true },
  { id: 'doctors', path: 'doctors', fullPath: '/patient/doctors', label: 'Find Doctors', icon: Stethoscope },
  { id: 'appointments', path: 'appointments', fullPath: '/patient/appointments', label: 'My Appointments', icon: CalendarDays },
  { id: 'queue', path: 'queue', fullPath: '/patient/queue', label: 'Live Queue', icon: Activity },
  { id: 'family', path: 'family', fullPath: '/patient/family', label: 'Family Members', icon: HeartHandshake },
  { id: 'notifications', path: 'notifications', fullPath: '/patient/notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', path: 'profile', fullPath: '/patient/profile', label: 'Profile', icon: UserRound },
];

export const DOCTOR_ROUTES: RouteItem[] = [
  { id: 'dashboard', path: '', fullPath: '/doctor', label: "Dashboard / Today's Schedule", icon: Clock, end: true },
  { id: 'queue', path: 'queue', fullPath: '/doctor/queue', label: 'Patient Queue', icon: Users },
  { id: 'availability', path: 'availability', fullPath: '/doctor/availability', label: 'Availability', icon: UserCheck },
  { id: 'delays', path: 'delays', fullPath: '/doctor/delays', label: 'Delays & Reschedule Requests', icon: AlertTriangle },
  { id: 'stats', path: 'stats', fullPath: '/doctor/stats', label: 'Statistics', icon: BarChart3 },
  { id: 'notifications', path: 'notifications', fullPath: '/doctor/notifications', label: 'Notifications', icon: Bell },
];

export const HOSPITAL_ADMIN_ROUTES: RouteItem[] = [
  { id: 'dashboard', path: '', fullPath: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { id: 'doctors', path: 'doctors', fullPath: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
  { id: 'schedules', path: 'schedules', fullPath: '/admin/schedules', label: 'Schedules', icon: CalendarDays },
  { id: 'queue', path: 'queue', fullPath: '/admin/queue', label: 'Live Queue Monitor', icon: Activity },
  { id: 'insights', path: 'insights', fullPath: '/admin/insights', label: 'AI Insights', icon: Sparkles, highlight: true },
  { id: 'announcements', path: 'announcements', fullPath: '/admin/announcements', label: 'Announcements', icon: Bell },
  { id: 'notifications', path: 'notifications', fullPath: '/admin/notifications', label: 'Notifications', icon: AlertTriangle },
];

export const SUPER_ADMIN_ROUTES: RouteItem[] = [
  { id: 'overview', path: '', fullPath: '/super', label: 'Overview', icon: LayoutDashboard, end: true },
  { id: 'hospitals', path: 'hospitals', fullPath: '/super/hospitals', label: 'Hospitals', icon: Building2 },
  { id: 'users', path: 'users', fullPath: '/super/users', label: 'Users', icon: ShieldCheck },
  { id: 'audit', path: 'audit', fullPath: '/super/audit', label: 'Audit Logs', icon: Sliders },
  { id: 'agents', path: 'agents', fullPath: '/super/agents', label: 'AI Agent Runs', icon: Bot, highlight: true },
  { id: 'health', path: 'health', fullPath: '/super/health', label: 'System Health', icon: HeartPulse },
];

export function getRoutesForRole(role?: UserRole | null): RouteItem[] {
  const norm = normalizeRole(role);
  switch (norm) {
    case 'doctor':
      return DOCTOR_ROUTES;
    case 'hospital_admin':
      return HOSPITAL_ADMIN_ROUTES;
    case 'super_admin':
      return SUPER_ADMIN_ROUTES;
    case 'patient':
    default:
      return PATIENT_ROUTES;
  }
}
