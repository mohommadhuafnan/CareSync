import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
  Phone,
  Shield,
  Sparkles,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  User as UserIcon,
  Search,
  FileText,
  Clock,
  HeartPulse,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [networkDropdownOpen, setNetworkDropdownOpen] = useState(false);

  const asiriHospitals = [
    { name: 'Asiri Medical Hospital', location: 'Kirula Road, Colombo 05', phone: '+94 11 452 3300' },
    { name: 'Asiri Surgical Hospital', location: 'Narahenpita, Colombo 05', phone: '+94 11 452 4400' },
    { name: 'Asiri Central Hospital', location: 'Norris Canal Road, Colombo 10', phone: '+94 11 466 5500' },
    { name: 'Asiri Hospital Kandy', location: 'Peradeniya Road, Kandy', phone: '+94 81 452 8800' },
    { name: 'Asiri Hospital Galle', location: 'Wakwella Road, Galle', phone: '+94 91 464 0640' },
    { name: 'Asiri Hospital Matara', location: 'Anagarika Dharmapala Mw, Matara', phone: '+94 41 464 4600' },
    { name: 'Asiri Laboratories', location: 'Island-wide Collection Centers', phone: '+94 11 452 3355' },
  ];

  const handlePortalRedirect = () => {
    if (!user) return navigate('/login');
    navigate(`/${user.role}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white transition-all shadow-sm">
      {/* 1. Asiri Health Official Top Bar */}
      <div className="bg-[#002b4c] text-slate-200 text-xs py-1.5 px-4 sm:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-6">
            {/* Asiri Network Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNetworkDropdownOpen(!networkDropdownOpen)}
                className="flex items-center gap-1.5 font-semibold text-white hover:text-amber-300 transition-colors py-0.5"
              >
                <span className="text-[11px] uppercase tracking-wider">Asiri Hospital Network</span>
                <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
              </button>

              {networkDropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white text-ink rounded-2xl shadow-2xl border border-orange-100 py-3 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-1 text-[10px] font-extrabold text-muted uppercase tracking-wider border-b border-slate-100">
                    6 Hospitals Across Sri Lanka
                  </div>
                  {asiriHospitals.map((h, i) => (
                    <div
                      key={i}
                      className="px-4 py-2 hover:bg-primary-tint cursor-pointer flex flex-col transition-colors border-b border-slate-50 last:border-b-0"
                      onClick={() => setNetworkDropdownOpen(false)}
                    >
                      <span className="text-xs font-bold text-ink hover:text-primary">{h.name}</span>
                      <span className="text-[10px] text-muted">{h.location}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span className="hidden md:inline-block text-white/30">|</span>
            <span className="hidden md:inline-block text-[11px] text-slate-300">
              Online Payments • Diagnostic Reports • Tele-Consultations
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden lg:flex items-center gap-1 text-[11px] text-amber-300 font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <span>PS-05 Reducing Hospital Waiting Times</span>
            </span>

            {/* Emergency 1313 button */}
            <a
              href="tel:1313"
              className="flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-primary text-white text-[11px] px-3 py-1 rounded-full font-bold shadow-sm hover:scale-105 active:scale-95 transition-all"
            >
              <Phone className="w-3 h-3 text-amber-200 animate-pulse" />
              <span>Emergency: 1313</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar with Authentic Asiri Logo + CareSync AI */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src="https://asirihealth.com/public/frontend/asiri_health/images/logo.png"
            alt="Asiri Health"
            className="h-10 sm:h-12 w-auto object-contain"
          />
          <div className="h-8 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/30 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-heading font-extrabold text-base tracking-tight text-ink">CareSync</span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-primary text-white uppercase">AI</span>
              </div>
              <span className="text-[9px] text-muted tracking-tight hidden sm:block">One Conversation Coordination</span>
            </div>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-7 text-xs font-bold text-slate-700 tracking-wide uppercase">
          <Link to="/" className="text-primary hover:text-primary-deep transition-colors">
            Home
          </Link>
          <a href="#doctor-search" className="hover:text-primary transition-colors">
            Find Doctors
          </a>
          <a href="#agents" className="hover:text-primary transition-colors flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>AI Agents</span>
          </a>
          <a href="#features" className="hover:text-primary transition-colors">
            Capabilities
          </a>
          <a href="#who-its-for" className="hover:text-primary transition-colors">
            Portals
          </a>
          <Link
            to="/patient/assistant"
            className="px-3 py-1.5 rounded-full bg-primary-tint text-primary-deep font-extrabold border border-border-orange hover:bg-orange-100 transition-colors flex items-center gap-1"
          >
            <span>AI Assistant</span>
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2.5">
              <button
                onClick={handlePortalRedirect}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white shadow-sm shadow-orange-500/25 hover:bg-primary-hover transition-all"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>My Portal ({user.role})</span>
              </button>
              <button
                onClick={logout}
                className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-primary hover:bg-slate-50 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white shadow-md shadow-orange-500/25 hover:bg-primary-hover hover:scale-105 active:scale-95 transition-all"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-6 space-y-4 animate-in fade-in">
          <nav className="flex flex-col space-y-3 font-semibold text-xs text-slate-700 uppercase tracking-wider">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-primary py-1">
              Home
            </Link>
            <a href="#doctor-search" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-primary">
              Find Doctors
            </a>
            <a href="#agents" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-primary">
              AI Multi-Agents
            </a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-primary">
              Features
            </a>
            <a href="#who-its-for" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-primary">
              Portals
            </a>
            <Link to="/patient/assistant" onClick={() => setMobileMenuOpen(false)} className="text-primary font-bold py-1">
              AI Health Assistant
            </Link>
          </nav>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handlePortalRedirect();
                }}
                className="w-full py-2.5 rounded-xl font-bold bg-primary text-white text-xs"
              >
                Open {user.role} Portal
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-xl font-bold text-slate-700 border border-slate-200 text-xs text-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-xl font-bold bg-primary text-white text-xs text-center shadow-md shadow-orange-500/25"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
