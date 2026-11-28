import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/common/Logo';
import {
  LayoutDashboard,
  Bot,
  UserRoundCheck,
  CalendarDays,
  Users,
  Bell,
  Clock,
  BarChart3,
  Building2,
  Stethoscope,
  Sparkles,
  LogOut,
  Sliders,
  ShieldCheck,
  AlertCircle,
  Activity,
} from 'lucide-react';

interface SidebarProps {
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'patient':
        return [
          { to: '/patient', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/patient/assistant', label: 'AI Health Assistant', icon: Bot, highlight: true },
          { to: '/patient/doctors', label: 'Find Doctors', icon: Stethoscope },
          { to: '/patient/appointments', label: 'My Appointments', icon: CalendarDays },
          { to: '/patient/family', label: 'Family Members', icon: Users },
          { to: '/patient/notifications', label: 'Notifications', icon: Bell },
        ];

      case 'doctor':
        return [
          { to: '/doctor', label: "Today's Clinic", icon: Clock },
          { to: '/doctor/queue', label: 'Waiting Queue', icon: Users },
          { to: '/doctor/stats', label: 'Performance Stats', icon: BarChart3 },
        ];

      case 'admin':
        return [
          { to: '/admin', label: 'Hospital Overview', icon: LayoutDashboard },
          { to: '/admin/doctors', label: 'Doctor Directory', icon: Stethoscope },
          { to: '/admin/schedules', label: 'Manage Schedules', icon: CalendarDays },
          { to: '/admin/queue', label: 'Live Queue Monitor', icon: Activity },
          { to: '/admin/insights', label: 'AI Operational Insights', icon: Sparkles, highlight: true },
          { to: '/admin/announcements', label: 'Announcements', icon: Bell },
        ];

      case 'super':
        return [
          { to: '/super', label: 'System Overview', icon: LayoutDashboard },
          { to: '/super/hospitals', label: 'Hospital Network', icon: Building2 },
          { to: '/super/users', label: 'User Directory & RBAC', icon: ShieldCheck },
          { to: '/super/audit', label: 'Audit Trail', icon: Sliders },
          { to: '/super/agents', label: 'AI Agent Telemetry', icon: Bot, highlight: true },
        ];

      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <aside className="w-68 h-screen bg-white border-r border-orange-100 flex flex-col justify-between p-4 sticky top-0">
      <div className="space-y-6">
        {/* Brand header */}
        <div className="px-3 pt-2">
          <Logo size="md" />
        </div>

        {/* Portal Identifier */}
        <div className="px-3 py-2 rounded-xl bg-primary-tint/60 border border-orange-100 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-muted tracking-wider">Active Portal</div>
            <div className="text-xs font-bold text-primary-deep capitalize">
              {user?.role === 'super' ? 'Super Admin' : user?.role + ' Portal'}
            </div>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>

        {/* Navigation items */}
        <nav className="space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/patient' || link.to === '/doctor' || link.to === '/admin' || link.to === '/super'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary-tint text-primary-deep font-semibold border-r-4 border-primary shadow-sm'
                      : 'text-slate-600 hover:text-primary hover:bg-orange-50/60'
                  }`
                }
              >
                <Icon className={`w-4 h-4 ${link.highlight ? 'text-primary' : ''}`} />
                <span>{link.label}</span>
                {link.highlight && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary text-white">
                    AI
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User profile & Logout */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-amber-500 text-white font-bold flex items-center justify-center text-sm shadow-sm">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-ink truncate">{user?.name || 'User'}</p>
            <p className="text-[11px] text-muted truncate">{user?.email || ''}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
