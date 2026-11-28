import React from 'react';
import { Link } from 'react-router-dom';
import { UserCheck, FileText, CreditCard, Bot, Activity, ArrowRight } from 'lucide-react';

export const AsiriOnlineServices: React.FC = () => {
  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-12 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black font-niramit uppercase text-[#002b4c]">
            Use the convenience of our online services here
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-niramit">
            Integrated with CareSync AI for instant appointments, live digital tokens, and laboratory results.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            to="/patient/doctors"
            className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-[#3fbcb9] transition-all flex flex-col items-center text-center group"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#8393ca] text-white flex items-center justify-center mb-4 group-hover:bg-[#47ccc8] transition-colors">
              <UserCheck className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-bold font-niramit text-[#002b4c] uppercase">
              Doctor Appointments
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Book specialist slots across 6 Asiri hospitals with zero waiting room queues.
            </p>
          </Link>

          <a
            href="https://asirihealth.com/download-lab-reports"
            target="_blank"
            rel="noreferrer"
            className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-[#3fbcb9] transition-all flex flex-col items-center text-center group"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#3fbcb9] text-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-bold font-niramit text-[#002b4c] uppercase">
              Download Lab Reports
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Instant secure access to clinical diagnostic results from Asiri Laboratories.
            </p>
          </a>

          <a
            href="https://asirihealth.com/payment-portal"
            target="_blank"
            rel="noreferrer"
            className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-[#3fbcb9] transition-all flex flex-col items-center text-center group"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#002b4c] text-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <CreditCard className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-bold font-niramit text-[#002b4c] uppercase">
              Online Payments
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Pay clinic consultation fees and hospital admission deposits safely online.
            </p>
          </a>

          <Link
            to="/patient/assistant"
            className="p-6 rounded-3xl bg-gradient-to-br from-[#002b4c] to-[#0a4d80] text-white border border-slate-200/80 shadow-sm hover:shadow-xl transition-all flex flex-col items-center text-center group"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/20 text-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Bot className="w-8 h-8 text-cyan-300" />
            </div>
            <h3 className="text-sm font-bold font-niramit text-white uppercase">
              CareSync AI Assistant
            </h3>
            <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
              Autonomous clinical triage and 60% wait reduction in English, Sinhala & Tamil.
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
};
