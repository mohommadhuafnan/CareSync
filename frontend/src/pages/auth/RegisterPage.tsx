import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/common/Logo';
import { HeartPulse, CheckCircle2 } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser = {
      id: 'usr-' + Date.now(),
      name: name || 'Kamal Perera',
      email: email || 'patient@demo.com',
      role: 'patient' as const,
      phone: phone || '+94 77 123 4567',
    };
    login(`token-${newUser.id}`, newUser);
    navigate('/patient');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      <div className="hidden lg:flex lg:col-span-5 hero-gradient p-12 text-white flex-col justify-between">
        <Logo white size="lg" showTagline />

        <div className="space-y-4">
          <h2 className="text-3xl font-extrabold font-heading">
            Join Asiri Health CareSync AI
          </h2>
          <p className="text-orange-100 text-sm leading-relaxed">
            Create your patient account to book specialist consultations, track real-time queue tokens, and coordinate complete care.
          </p>

          <ul className="space-y-2 pt-4 text-xs">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-200" />
              <span>Zero waiting room uncertainty</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-200" />
              <span>Itemized LKR hospital quotations</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-200" />
              <span>Multi-lingual AI assistant (English, Sinhala, Tamil)</span>
            </li>
          </ul>
        </div>

        <div className="text-xs text-orange-200">Team ZENO • Hackathon PS-05</div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-16 py-12 max-w-xl mx-auto w-full">
        <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink">
          Create Patient Account
        </h2>
        <p className="mt-1 text-sm text-muted">Sign up to access immediate doctor appointments.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Kamal Perera"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kamal@gmail.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mobile Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+94 77 123 4567"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl font-bold bg-primary text-white text-sm shadow-md shadow-orange-500/25 hover:bg-primary-hover transition-colors"
          >
            Complete Registration
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
