import React from 'react';
import { MessageSquare, Cpu, CheckCircle2, Activity } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Tell the AI Your Need',
    desc: 'Describe your symptoms, request a doctor, or upload a medical report in English, Sinhala, or Tamil.',
    icon: MessageSquare,
  },
  {
    step: '02',
    title: 'Agents Coordinate',
    desc: '7 autonomous specialist agents match clinical urgency, find earliest slots, and compute transparent LKR quotes.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Confirm Booking',
    desc: 'Review doctor credentials, time slot, and itemized breakdown, then confirm with a single click.',
    icon: CheckCircle2,
  },
  {
    step: '04',
    title: 'Track Live Queue',
    desc: 'Receive your digital token. Monitor queue progress and delay alerts from home, arriving just in time.',
    icon: Activity,
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-primary tracking-widest uppercase bg-primary-tint px-3 py-1 rounded-full border border-border-orange">
            Simple 4-Step Journey
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink">
            How CareSync AI Coordinates Your Visit
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Eliminating paperwork and phone call queues through instant intelligent automation.
          </p>
        </div>

        {/* 4 Steps Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={i}
                className="relative bg-white p-7 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-lg transition-all space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-amber-500 text-white flex items-center justify-center font-extrabold font-heading text-base shadow-md shadow-orange-500/20">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-black font-heading text-orange-200">
                    {s.step}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-bold font-heading text-ink">{s.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
