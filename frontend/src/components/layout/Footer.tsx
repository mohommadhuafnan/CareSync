import React from 'react';
import { Logo } from '@/components/common/Logo';
import { Phone, MapPin, Mail, Shield, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Logo white size="lg" />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              CareSync AI is an autonomous multi-agent healthcare coordination platform
              engineered for Asiri Health. Eliminating hospital bottlenecks, reducing outpatient waiting
              times by 60%, and ensuring seamless care delivery.
            </p>
            <div className="flex items-center gap-2 text-xs text-orange-400 font-semibold">
              <Shield className="w-4 h-4" />
              <span>Team ZENO | Problem Statement PS-05</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white font-heading font-bold text-sm tracking-wider uppercase">
              CareSync Portals
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="/patient" className="hover:text-primary transition-colors">Patient Portal</a></li>
              <li><a href="/doctor" className="hover:text-primary transition-colors">Doctor Portal</a></li>
              <li><a href="/admin" className="hover:text-primary transition-colors">Hospital Admin</a></li>
              <li><a href="/super" className="hover:text-primary transition-colors">Super Admin</a></li>
              <li><a href="/patient/assistant" className="hover:text-primary transition-colors">AI Health Assistant</a></li>
            </ul>
          </div>

          {/* Asiri Network */}
          <div className="space-y-3">
            <h4 className="text-white font-heading font-bold text-sm tracking-wider uppercase">
              Asiri Health Network
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Asiri Central Hospital, Colombo 10</li>
              <li>Asiri Surgical Hospital, Narahenpita</li>
              <li>Asiri Medical Hospital, Kirula Road</li>
              <li>Asiri Hospital Kandy</li>
              <li>Asiri Hospital Galle</li>
            </ul>
          </div>

          {/* Emergency & Support */}
          <div className="space-y-3">
            <h4 className="text-white font-heading font-bold text-sm tracking-wider uppercase">
              24/7 Assistance
            </h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-center gap-2 text-white font-bold bg-primary/20 border border-primary/30 px-3 py-2 rounded-xl text-primary">
                <Phone className="w-4 h-4 text-primary" />
                <span>Emergency: 1313</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>support@caresync.asiri.lk</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>Norris Canal Road, Colombo 10</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} CareSync AI. Designed with <Heart className="inline w-3 h-3 text-red-500 fill-red-500" /> by Team ZENO.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-400">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400">Terms of Service</a>
            <a href="#" className="hover:text-slate-400">HIPAA & Clinical Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
