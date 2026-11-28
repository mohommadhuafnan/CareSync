import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
  Phone,
  Search,
  FileText,
  ChevronDown,
  Menu,
  X,
  User,
  CreditCard,
  Building2,
  Calendar,
  ExternalLink,
  Shield,
  Stethoscope
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [networkDropdownOpen, setNetworkDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const hospitals = [
    { name: 'Asiri Medical Hospital', location: 'Kirula Road, Colombo 05', phone: '+94 11 452 3300' },
    { name: 'Asiri Surgical Hospital', location: 'Narahenpita, Colombo 05', phone: '+94 11 452 4400' },
    { name: 'Asiri Central Hospital', location: 'Norris Canal Road, Colombo 10', phone: '+94 11 466 5500' },
    { name: 'Asiri Hospital Kandy', location: 'Peradeniya Road, Kandy', phone: '+94 81 452 8800' },
    { name: 'Asiri Hospital Galle', location: 'Wakwella Road, Galle', phone: '+94 91 464 0640' },
    { name: 'Asiri Hospital Matara', location: 'Anagarika Dharmapala Mw, Matara', phone: '+94 41 464 4600' },
    { name: 'Asiri Laboratories', location: 'Island-wide Collection Centers', phone: '+94 11 452 3355' },
  ];

  return (
    <>
      {/* 1. Dark Top Bar (Asiri Network & Payments) */}
      <div className="w-full bg-[#002B4C] text-white text-xs py-1.5 px-4 sm:px-8 z-50 relative">
        <div className="max-w-7xl mx-auto flex items-center justify-end gap-3 sm:gap-4">
          <Link
            to="/patient"
            className="px-3.5 py-1 rounded-full bg-white text-[#002B4C] font-bold text-[11px] hover:bg-orange-50 transition-colors shadow-sm"
          >
            Online Payments
          </Link>

          {/* Asiri Network Dropdown */}
          <div className="relative">
            <button
              onClick={() => setNetworkDropdownOpen(!networkDropdownOpen)}
              className="flex items-center gap-1.5 font-bold text-white hover:text-amber-300 transition-colors py-1 px-2 text-[11px]"
            >
              <span>Asiri Network</span>
              <Menu className="w-3.5 h-3.5 ml-0.5" />
            </button>

            {networkDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 py-3 z-50">
                <div className="px-4 py-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Six Hospitals & Laboratories Network
                </div>
                <div className="mt-2 divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {hospitals.map((h, i) => (
                    <a
                      key={i}
                      href="#network"
                      onClick={() => setNetworkDropdownOpen(false)}
                      className="block px-4 py-2 hover:bg-orange-50/60 transition-colors"
                    >
                      <div className="font-bold text-xs text-[#002B4C]">{h.name}</div>
                      <div className="text-[10px] text-slate-500">{h.location}</div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main White Floating Header Card */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md shadow-md border-b border-slate-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3">
          {/* Top Row: Logo, Phone, Lab Reports, Search, Appointments CTA */}
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 shrink-0">
              {/* Asiri Geometric Vertical Bars Emblem */}
              <div className="w-10 h-10 flex items-center justify-center">
                <svg viewBox="0 0 48 48" className="w-9 h-9 text-[#F97316]" fill="currentColor">
                  {/* Central vertical bars */}
                  <rect x="20" y="8" width="4" height="28" rx="2" fill="#F97316" />
                  <rect x="12" y="14" width="4" height="22" rx="2" fill="#F97316" />
                  <rect x="28" y="14" width="4" height="22" rx="2" fill="#F97316" />
                  <rect x="4" y="20" width="4" height="16" rx="2" fill="#002B4C" />
                  <rect x="36" y="20" width="4" height="16" rx="2" fill="#002B4C" />
                  <path d="M4 36 L20 42 L24 42 L40 36 L40 40 L24 46 L20 46 L4 40 Z" fill="#F97316" />
                </svg>
              </div>
              <div className="flex flex-col">
                <div className="font-extrabold text-xl sm:text-2xl tracking-tighter text-[#002B4C] leading-none flex items-center gap-1.5">
                  <span>ASIRI</span>
                  <span className="text-[#F97316]">HEALTH</span>
                </div>
                <span className="text-[9px] font-bold text-slate-400 tracking-[0.2em] uppercase mt-0.5">
                  LIVE MORE • CARESYNC AI
                </span>
              </div>
            </Link>

            {/* Middle Controls (Desktop) */}
            <div className="hidden lg:flex items-center gap-6 text-xs text-slate-700">
              {/* Hotline */}
              <a
                href="tel:1313"
                className="flex items-center gap-2 font-bold text-slate-800 hover:text-[#F97316] transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] font-black">
                  24/7
                </div>
                <span className="text-sm font-extrabold text-red-600">1313</span>
              </a>

              {/* Lab Reports */}
              <a
                href="#online-services"
                className="flex items-center gap-1.5 font-bold hover:text-[#F97316] transition-colors text-[11px] tracking-wide uppercase text-slate-700"
              >
                <FileText className="w-4 h-4 text-[#F97316]" />
                <span>DOWNLOAD LAB REPORTS</span>
              </a>

              {/* Search Bar */}
              <div className="relative w-56">
                <input
                  type="text"
                  placeholder="Search Here..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-3 pr-8 py-1.5 rounded-full border border-slate-300 text-xs focus:outline-none focus:border-[#F97316] bg-slate-50/50"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>

            {/* Doctor Appointments Pill Button */}
            <div className="flex items-center gap-3">
              <Link
                to="/patient/assistant"
                className="px-4 sm:px-6 py-2 rounded-full font-bold text-xs sm:text-sm text-white bg-[#6366F1] hover:bg-[#4F46E5] shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
              >
                <Stethoscope className="w-4 h-4" />
                <span className="tracking-wide uppercase">DOCTOR APPOINTMENTS</span>
              </Link>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Bottom Submenu Navigation Row */}
          <nav className="hidden lg:flex items-center gap-7 pt-3 mt-2 border-t border-slate-100 text-[13px] font-semibold text-slate-700">
            <Link to="/" className="text-[#F97316] font-bold hover:text-[#EA580C] transition-colors">
              Home
            </Link>
            <a href="#network" className="hover:text-[#F97316] flex items-center gap-1 transition-colors">
              <span>Centres of Excellence</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </a>
            <a href="#online-services" className="hover:text-[#F97316] flex items-center gap-1 transition-colors">
              <span>Services</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </a>
            <a href="#network" className="hover:text-[#F97316] transition-colors">
              Cancer Care
            </a>
            <a href="#network" className="hover:text-[#F97316] transition-colors">
              IVF & Fertility
            </a>
            <a href="#network" className="hover:text-[#F97316] transition-colors">
              Asiri International Health Center
            </a>
            <a href="#quality-data" className="hover:text-[#F97316] flex items-center gap-1 transition-colors">
              <span>Health Screening</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </a>
            <a href="#network" className="hover:text-[#F97316] flex items-center gap-1 transition-colors">
              <span>Asiri Group</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </a>
            <a href="#stories" className="hover:text-[#F97316] flex items-center gap-1 transition-colors">
              <span>Careers</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </nav>
        </div>

        {/* Mobile Flyout Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-xs text-red-600 flex items-center gap-1.5">
                <Phone className="w-4 h-4" /> 24/7 Hotline: 1313
              </span>
              <Link to="/login" className="text-xs font-bold text-primary">
                Patient Portal
              </Link>
            </div>
            <div className="flex flex-col space-y-2 text-sm font-semibold text-slate-700">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-[#F97316]">Home</Link>
              <a href="#network" onClick={() => setMobileMenuOpen(false)}>Centres of Excellence</a>
              <a href="#online-services" onClick={() => setMobileMenuOpen(false)}>Services</a>
              <a href="#quality-data" onClick={() => setMobileMenuOpen(false)}>Quality Data</a>
              <a href="#why-choose-us" onClick={() => setMobileMenuOpen(false)}>Why Choose Us</a>
              <a href="#stories" onClick={() => setMobileMenuOpen(false)}>Inspiring Stories</a>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
