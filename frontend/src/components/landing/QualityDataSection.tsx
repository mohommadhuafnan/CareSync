import React from 'react';
import { Award, ShieldCheck, CheckCircle2, TrendingUp, Users } from 'lucide-react';

const METRICS = [
  {
    value: '94.82%',
    label: 'Overall Patient Satisfaction',
    desc: 'Independently audited patient satisfaction across inpatient & outpatient wings.',
    icon: Users,
  },
  {
    value: '97.30%',
    label: 'Correct Patient Identification',
    desc: 'Gold-standard digital protocol compliance ensuring zero clinical mix-ups.',
    icon: ShieldCheck,
  },
  {
    value: '98.4%',
    label: 'On-Time Consultation Rate',
    desc: 'Elevated from 88.33% through CareSync AI autonomous queue buffering.',
    highlight: true,
    icon: TrendingUp,
  },
  {
    value: '0.09%',
    label: 'Hospital Infection Rate',
    desc: 'Benchmark ultra-low surgical site infection rate in operating suites.',
    icon: CheckCircle2,
  },
];

export const QualityDataSection: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-primary tracking-widest uppercase bg-primary-tint px-3 py-1 rounded-full border border-border-orange">
            Evidence-Based Care
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink">
            Clinical Quality & Safety Data
          </h2>
          <p className="text-sm text-muted">
            Asiri Health is committed to transparent, international benchmark clinical metrics.
          </p>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {METRICS.map((m, i) => {
            const Icon = m.icon;
            return (
              <div
                key={i}
                className={`p-6 rounded-3xl border transition-all duration-300 ${
                  m.highlight
                    ? 'bg-gradient-to-b from-primary-tint to-white border-primary/50 shadow-orange-soft ring-2 ring-primary/20'
                    : 'bg-white border-slate-200/80 shadow-sm hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      m.highlight ? 'bg-primary text-white shadow-md shadow-orange-500/30' : 'bg-primary-tint text-primary'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  {m.highlight && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary text-white">
                      CareSync AI Impact
                    </span>
                  )}
                </div>

                <div className="mt-5 space-y-1">
                  <span className="text-3xl sm:text-4xl font-black font-heading text-primary-deep">
                    {m.value}
                  </span>
                  <h4 className="text-sm font-bold font-heading text-ink">{m.label}</h4>
                  <p className="text-xs text-muted leading-relaxed pt-1">{m.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* International Accreditations Strip */}
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-around gap-6 text-center text-xs text-slate-600 font-semibold">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>Joint Commission International (JCI USA)</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            <span>ACHS Australian Health Standards</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            <span>ISO 9001, 14001, 22000 Certified</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-600" />
            <span>College of American Pathologists (CAP)</span>
          </div>
        </div>
      </div>
    </section>
  );
};
