import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/common/Logo';
import { LogOut } from 'lucide-react';
import { getRoutesForRole } from '@/routes/routeConfig';
import { normalizeRole } from '@/types';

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

  const navLinks = getRoutesForRole(user?.role);
  const normalizedRole = normalizeRole(user?.role);

  const getPortalTitle = () => {
    switch (normalizedRole) {
      case 'doctor':
        return 'Doctor Portal';
      case 'hospital_admin':
        return 'Hospital Admin Portal';
      case 'super_admin':
        return 'Super Admin Portal';
      case 'patient':
      default:
        return 'Patient Portal';
    }
  };

  return (
    <aside className="w-68 h-screen bg-white border-r border-teal-100 flex flex-col justify-between p-4 sticky top-0 overflow-y-auto">
      <div className="space-y-6">
        {/* Brand header */}
        <div className="px-3 pt-2">
          <Logo size="md" />
        </div>

        {/* Portal Identifier */}
        <div className="px-3 py-2 rounded-xl bg-primary-tint/60 border border-teal-100 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-muted tracking-wider">Active Portal</div>
            <div className="text-xs font-bold text-primary-deep capitalize">
              {getPortalTitle()}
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
                key={link.id}
                to={link.fullPath}
                end={link.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-primary-tint text-primary-deep font-semibold border-r-4 border-primary shadow-sm'
                      : 'text-slate-600 hover:text-primary hover:bg-teal-50/60'
                  }`
                }
              >
                <Icon className={`w-4 h-4 shrink-0 ${link.highlight ? 'text-primary' : ''}`} />
                <span className="truncate">{link.label}</span>
                {link.highlight && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary text-white shrink-0">
                    AI
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User profile & Logout */}
      <div className="pt-4 border-t border-slate-100 space-y-3 shrink-0">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00A896] to-[#002B4C] text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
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
