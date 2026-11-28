import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { UserRound, Mail, Phone, Hospital, ShieldCheck, Heart, FileText, Calendar } from 'lucide-react';

export const PatientProfilePage: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <UserRound className="w-7 h-7 text-primary" />
          <span>Patient Identity & Health Record</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Manage your personal contact details, verified national health identity, and preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-[#00A896] via-[#0E7490] to-[#002B4C] text-white font-extrabold text-3xl flex items-center justify-center shadow-md">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'K'}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-ink font-heading">{user?.name || 'Kamal Perera'}</h2>
            <p className="text-xs text-muted mt-0.5">National Health ID: #LK-7712345</p>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Citizen Profile</span>
          </span>
        </div>

        {/* Details Form / View */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-ink font-heading border-b border-slate-100 pb-3">
            Contact & Identification Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted tracking-wider flex items-center gap-1.5">
                <UserRound className="w-3.5 h-3.5 text-primary" />
                <span>Full Name</span>
              </span>
              <p className="text-sm font-bold text-ink">{user?.name || 'Kamal Perera'}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-primary" />
                <span>Email Address</span>
              </span>
              <p className="text-sm font-bold text-ink">{user?.email || 'patient@demo.com'}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted tracking-wider flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-primary" />
                <span>Contact Mobile</span>
              </span>
              <p className="text-sm font-bold text-ink">{user?.phone || '+94 77 123 4567'}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted tracking-wider flex items-center gap-1.5">
                <Hospital className="w-3.5 h-3.5 text-primary" />
                <span>Primary Care Hospital</span>
              </span>
              <p className="text-sm font-bold text-ink">Asiri Central Hospital, Colombo</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-primary-tint/50 border border-teal-100 flex items-start gap-3">
            <Heart className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-primary-deep">Emergency Care & Suwa Seriya (1990)</h4>
              <p className="text-xs text-slate-600 mt-0.5">
                In acute life-threatening situations, CareSync AI automatically connects telemetry to 1990 Suwa Seriya National Ambulance Dispatch.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
