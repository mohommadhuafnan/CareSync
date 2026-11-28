import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { ChevronDown, Search, Menu, X, User } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [networkDropdownOpen, setNetworkDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const hospitals = [
    { name: 'Asiri Medical', url: 'https://asirihealth.com/medical-home' },
    { name: 'Asiri Surgical', url: 'https://asirihealth.com/surgical-home' },
    { name: 'Asiri Central', url: 'https://asirihealth.com/central-home' },
    { name: 'Asiri Matara', url: 'https://asirihealth.com/matara-home' },
    { name: 'Asiri Galle', url: 'https://asirihealth.com/galle-home' },
    { name: 'Asiri Kandy', url: 'https://asirihealth.com/kandy-home' },
    { name: 'Asiri Laboratories', url: 'https://asirihealth.com/asiri-laboratories' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/patient/doctors');
  };

  return (
    <div className="w-full relative z-50">
      {/* 1. TOP DARK NAVY PILL (Floating Top Right - Exact Asiri Style) */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-12 flex justify-end pt-2">
        <div className="bg-[#002b4c] rounded-b-2xl py-1 px-4 flex items-center gap-3 text-xs shadow-md">
          <Link
            to="/admin"
            className="bg-white text-[#002b4c] font-bold px-3 py-1 rounded-full text-[11px] hover:bg-slate-100 transition-colors"
          >
            Hospital Admin
          </Link>
          <a
            href="https://asirihealth.com/payment-portal"
            target="_blank"
            rel="noreferrer"
            className="bg-white text-[#002b4c] font-bold px-3 py-1 rounded-full text-[11px] hover:bg-slate-100 transition-colors"
          >
            Online Payments
          </a>

          {/* Asiri Network dropdown button */}
          <div className="relative">
            <button
              onClick={() => setNetworkDropdownOpen(!networkDropdownOpen)}
              className="text-white font-bold flex items-center gap-1.5 py-1 px-2 text-[11px] hover:text-cyan-300 transition-colors"
            >
              <span>Asiri Network</span>
              <span className="text-sm">☰</span>
            </button>

            {networkDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white text-ink rounded-xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in">
                <div className="px-3 py-1 text-[10px] font-extrabold text-muted uppercase tracking-wider border-b border-slate-100">
                  Select Hospital Branch
                </div>
                {hospitals.map((h, i) => (
                  <a
                    key={i}
                    href={h.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#3fbcb9]/10 hover:text-[#002b4c] transition-colors"
                  >
                    {h.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN FLOATING WHITE NAVBAR CARD (Exact Asiri Style) */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-12 mt-1">
        <div className="bg-white rounded-[22px] shadow-lg shadow-black/5 px-6 sm:px-8 py-3.5 border border-slate-100/80">
          {/* Top Utility Row */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100/60">
            {/* Left: Asiri Health Official Logo */}
            <Link to="/" className="flex items-center gap-3">
              <img
                src="https://asirihealth.com/public/frontend/asiri_health/images/logo.png"
                alt="Asiri Health"
                className="h-11 sm:h-13 w-auto object-contain"
              />
            </Link>

            {/* Right utilities: 1313, Download Lab Reports, Search, Doctor Appointments */}
            <div className="hidden lg:flex items-center gap-5 text-xs">
              {/* Emergency 1313 */}
              <a
                href="tel:1313"
                className="flex items-center gap-1.5 text-slate-800 font-extrabold text-sm hover:text-red-600 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black">
                  24/7
                </div>
                <span className="tracking-wide">1313</span>
              </a>

              {/* Download Lab Reports */}
              <a
                href="https://asirihealth.com/download-lab-reports"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-slate-800 uppercase tracking-tight text-[11px] hover:text-[#3fbcb9] transition-colors"
              >
                DOWNLOAD LAB REPORTS
              </a>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Here..."
                  className="pl-3 pr-8 py-1.5 rounded-full border border-slate-300 text-xs w-44 focus:w-56 focus:outline-none focus:border-[#3fbcb9] transition-all"
                />
                <button type="submit" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                  <Search className="w-3.5 h-3.5" />
                </button>
              </form>

              {/* Doctor Appointments Button (#8393ca pill with doctor icon) */}
              <Link
                to="/patient/doctors"
                className="bg-[#8393ca] hover:bg-[#7282b8] text-white font-bold text-xs uppercase px-4 py-2 rounded-full flex items-center gap-2 shadow-sm transition-all"
              >
                <User className="w-3.5 h-3.5" />
                <span>DOCTOR APPOINTMENTS</span>
              </Link>

              {/* AI Health Assistant Button */}
              <Link
                to="/patient/assistant"
                className="bg-[#3fbcb9] hover:bg-[#34a5a2] text-white font-bold text-xs uppercase px-3.5 py-2 rounded-full flex items-center gap-1.5 shadow-sm transition-all"
              >
                <span>AI Assistant</span>
              </Link>
            </div>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Bottom Menu Navigation Links */}
          <nav className="hidden lg:flex items-center justify-between pt-3 text-[13px] font-bold text-slate-800 font-niramit">
            <Link to="/" className="hover:text-[#3fbcb9] transition-colors">
              Home
            </Link>

            <div className="relative group py-1">
              <a href="#centres" className="flex items-center gap-1 hover:text-[#3fbcb9] transition-colors cursor-pointer">
                <span>Centres of Excellence</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </a>
            </div>

            <div className="relative group py-1">
              <a href="#services" className="flex items-center gap-1 hover:text-[#3fbcb9] transition-colors cursor-pointer">
                <span>Services</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </a>
            </div>

            <a href="https://asirihealth.com/cancer-home" target="_blank" rel="noreferrer" className="hover:text-[#3fbcb9] transition-colors">
              Cancer Care
            </a>

            <a href="https://asirihealth.com/nova-home" target="_blank" rel="noreferrer" className="hover:text-[#3fbcb9] transition-colors">
              IVF & Fertility
            </a>

            <a href="https://asirihealth.com/international-health-center" target="_blank" rel="noreferrer" className="hover:text-[#3fbcb9] transition-colors">
              Asiri International Health Center
            </a>

            <div className="relative group py-1">
              <span className="flex items-center gap-1 hover:text-[#3fbcb9] transition-colors cursor-pointer">
                <span>Health Screening</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </span>
            </div>

            <div className="relative group py-1">
              <span className="flex items-center gap-1 hover:text-[#3fbcb9] transition-colors cursor-pointer">
                <span>Asiri Group</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </span>
            </div>

            <a href="https://asirihealth.com/careers" target="_blank" rel="noreferrer" className="hover:text-[#3fbcb9] transition-colors">
              Careers
            </a>
          </nav>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden pt-4 pb-2 space-y-3 font-semibold text-xs text-slate-800 border-t border-slate-100 mt-3">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-[#3fbcb9]">
                Home
              </Link>
              <a href="#centres" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-[#3fbcb9]">
                Centres of Excellence
              </a>
              <a href="#services" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-[#3fbcb9]">
                Services
              </a>
              <Link to="/patient/doctors" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-[#3fbcb9]">
                Doctor Appointments
              </Link>
              <Link to="/patient/assistant" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-[#3fbcb9]">
                AI Health Assistant
              </Link>
              <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-[#002b4c] font-bold">
                Hospital Operations Admin
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
