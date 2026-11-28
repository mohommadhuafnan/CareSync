import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/common/Logo';
import { UserRole } from '@/types';
import { HeartPulse, ArrowRight, ShieldCheck, User } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAsDemo } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const demoAccounts: Array<{ role: UserRole; title: string; email: string; desc: string }> = [
    { role: 'patient', title: 'Patient', email: 'patient@demo.com', desc: 'Kamal Perera - Appointments & Queue' },
    { role: 'doctor', title: 'Doctor', email: 'doctor@demo.com', desc: 'Dr. Anura Bandara - Asiri Central Cardiology' },
    { role: 'admin', title: 'Hospital Admin', email: 'hospital@demo.com', desc: 'Asiri Central Clinic Operations' },
    { role: 'super', title: 'Super Admin', email: 'super@demo.com', desc: 'ZENO Platform & Telemetry' },
  ];

  const handleDemoSelect = (role: UserRole) => {
    loginAsDemo(role);
    navigate(`/${role}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAsDemo('patient');
    navigate('/patient');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left panel: Vivid Orange Gradient with Asiri branding */}
      <div className="hidden lg:flex lg:col-span-5 hero-gradient p-12 text-white flex-col justify-between relative overflow-hidden">
        <div>
          <Logo white size="lg" showTagline />
        </div>

        <div className="space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md">
            <HeartPulse className="w-4 h-4 text-amber-200" />
            <span>Asiri Health Coordination</span>
          </div>
          <h2 className="text-3xl font-extrabold font-heading leading-tight">
            Healthcare coordination redefined for Sri Lanka.
          </h2>
          <p className="text-orange-100 text-sm leading-relaxed">
            Eliminating long waiting rooms with autonomous AI agents, transparent pricing, and instant real-time queue tracking.
          </p>
        </div>

        <div className="pt-6 border-t border-white/20 text-xs text-orange-200">
          Team ZENO • Hackathon Problem PS-05
        </div>
      </div>

      {/* Right panel: Login form + 1-Click Demo selector */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-16 py-12 max-w-xl mx-auto w-full">
        <div className="lg:hidden mb-8">
          <Logo size="md" />
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink">Sign In to CareSync</h2>
          <p className="mt-1.5 text-sm text-muted">
            Access your patient portal, doctor clinic, or hospital administration.
          </p>
        </div>

        {/* 1-Click Demo Accounts Chips */}
        <div className="mt-8 p-4 rounded-2xl bg-primary-tint/60 border border-border-orange">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Instant 1-Click Demo Login</span>
            </span>
            <span className="text-[10px] text-muted">Password: Demo@1234</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {demoAccounts.map((account) => (
              <button
                key={account.role}
                type="button"
                onClick={() => handleDemoSelect(account.role)}
                className="p-2.5 rounded-xl bg-white border border-orange-200 hover:border-primary hover:shadow-sm text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink group-hover:text-primary transition-colors">
                    {account.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-[11px] text-muted mt-0.5 truncate">{account.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Standard Email Login Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@demo.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl font-bold bg-primary text-white text-sm shadow-md shadow-orange-500/25 hover:bg-primary-hover transition-colors"
          >
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-primary hover:underline">
            Register as Patient
          </Link>
        </p>
      </div>
    </div>
  );
};
