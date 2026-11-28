import React from 'react';
import { XCircle, CheckCircle2, Clock, Zap, FileText, Smartphone } from 'lucide-react';

export const BeforeAfterSection: React.FC = () => {
  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-primary tracking-widest uppercase bg-primary-tint px-3 py-1 rounded-full border border-border-orange">
            The CareSync Advantage
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink">
            Transforming Hospital Waiting Times
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Directly solving Problem Statement PS-05 by replacing hospital waiting room anxiety with autonomous coordination.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Traditional Hospital Visit */}
          <div className="p-8 rounded-3xl bg-white border border-rose-200/80 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-rose-100">
              <div className="flex items-center gap-2 text-rose-600 font-bold font-heading text-lg">
                <XCircle className="w-6 h-6" />
                <span>Traditional Hospital Visits</span>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700">
                High Waiting Stress
              </span>
            </div>

            <ul className="space-y-4 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink block">3+ Hours in Waiting Rooms</strong>
                  Patients arrive without knowing if clinics are delayed or doctors are detained in emergency surgeries.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink block">Opaque & Surprise Hospital Bills</strong>
                  Unclear fee breakdowns with unexpected diagnostic additions upon discharge.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink block">Rigid Rescheduling Hassles</strong>
                  Missed appointments result in starting from the beginning of multi-week queues.
                </div>
              </li>
            </ul>
          </div>

          {/* With CareSync AI */}
          <div className="p-8 rounded-3xl bg-gradient-to-br from-primary-tint/60 via-white to-orange-50/50 border-2 border-primary shadow-orange-soft space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
              Hackathon Solution PS-05
            </div>

            <div className="flex items-center justify-between pb-4 border-b border-orange-200">
              <div className="flex items-center gap-2 text-primary-deep font-bold font-heading text-lg">
                <CheckCircle2 className="w-6 h-6 text-primary" />
                <span>With CareSync AI</span>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                60% Shorter Waits
              </span>
            </div>

            <ul className="space-y-4 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink block">Live Digital Token & Sub-15m Wait Times</strong>
                  Patients arrive right when their token is next in line. Real-time delay alerts notify them before leaving home.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Smartphone className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink block">Guaranteed Itemized LKR Quotations</strong>
                  Instant breakdowns of consultant fees, hospital facility charges, and diagnostic estimates.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink block">Autonomous Smart Rescheduling & Standby Lists</strong>
                  Smart slot re-allocation fills cancelled slots instantly, keeping doctors on schedule and patients cared for.
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
