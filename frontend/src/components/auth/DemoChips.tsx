import React from 'react';
import { motion } from 'framer-motion';
import { User, Stethoscope, Building2, ShieldCheck, Sparkles, Loader2 } from 'lucide-react';
import { UserRole } from '@/types';

interface DemoChipsProps {
  onSelect: (role: UserRole, email: string) => void;
  loadingRole: string | null;
}

export const DemoChips: React.FC<DemoChipsProps> = ({ onSelect, loadingRole }) => {
  const demoAccounts: Array<{
    role: UserRole;
    label: string;
    email: string;
    icon: React.ReactNode;
    subtitle: string;
    badgeCol: string;
  }> = [
    {
      role: 'patient',
      label: 'Patient',
      email: 'patient@demo.com',
      icon: <User className="w-3.5 h-3.5 text-teal-700" />,
      subtitle: 'Kamal Perera',
      badgeCol: 'bg-teal-50 border-teal-200 text-teal-700',
    },
    {
      role: 'doctor',
      label: 'Doctor',
      email: 'doctor@demo.com',
      icon: <Stethoscope className="w-3.5 h-3.5 text-blue-600" />,
      subtitle: 'Dr. Anura Bandara',
      badgeCol: 'bg-blue-50 border-blue-200 text-blue-700',
    },
    {
      role: 'hospital_admin',
      label: 'Hospital Admin',
      email: 'hospital@demo.com',
      icon: <Building2 className="w-3.5 h-3.5 text-emerald-600" />,
      subtitle: 'Medora Central',
      badgeCol: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    },
    {
      role: 'super_admin',
      label: 'Super Admin',
      email: 'super@demo.com',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />,
      subtitle: 'Platform & Audit',
      badgeCol: 'bg-purple-50 border-purple-200 text-purple-700',
    },
  ];

  return (
    <div className="space-y-2 pt-3 border-t border-slate-100">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#00A896]" />
          <span>Quick 1-Click Demo Logins:</span>
        </div>
        <span className="text-[10px] text-slate-400">Pre-seeded accounts</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {demoAccounts.map((account) => {
          const isLoading = loadingRole === account.role;
          return (
            <motion.button
              key={account.role}
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(account.role, account.email)}
              disabled={!!loadingRole}
              className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:border-[#00A896] ${account.badgeCol} disabled:opacity-50`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="p-1 rounded-md bg-white border border-slate-100 shadow-2xs shrink-0">
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00A896]" /> : account.icon}
                </span>
                <span className="text-[10px] uppercase font-black tracking-wider opacity-70">
                  {account.label.split(' ')[0]}
                </span>
              </div>
              <div className="mt-1.5 leading-tight">
                <div className="text-xs font-bold text-slate-800 truncate">{account.label}</div>
                <div className="text-[10px] text-slate-500 truncate">{account.subtitle}</div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
