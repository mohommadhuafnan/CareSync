import React from 'react';
import { User, Stethoscope, Building2, ShieldCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ROLES = [
  {
    role: 'Patient',
    title: 'Patients & Families',
    desc: 'Instant doctor discovery, digital tokens, live queue position, transparent LKR pricing, and multi-lingual voice AI.',
    icon: User,
    link: '/patient',
    cta: 'Explore Patient Portal',
    badge: 'Zero Waiting Room Stress',
  },
  {
    role: 'Doctor',
    title: 'Consultants & Clinicians',
    desc: 'Live consultation console, call-next patient action, pause/resume session toggle, and real-time delay broadcaster.',
    icon: Stethoscope,
    link: '/doctor',
    cta: 'Open Clinic Console',
    badge: 'Optimized Outpatient Load',
  },
  {
    role: 'Hospital Admin',
    title: 'Hospital Operations',
    desc: 'Real-time clinic load area charts, department bottleneck alerts, slot generator, and Gemini-powered insights.',
    icon: Building2,
    link: '/admin',
    cta: 'Access Admin Dashboard',
    badge: 'Operational Efficiency',
  },
  {
    role: 'Super Admin',
    title: 'ZENO Platform Admin',
    desc: 'Cross-hospital network management, RBAC directory, audit trails, and 7-agent latency telemetry.',
    icon: ShieldCheck,
    link: '/super',
    cta: 'Open Telemetry Hub',
    badge: 'System Governance',
  },
];

export const RoleCardsSection: React.FC = () => {
  return (
    <section id="who-its-for" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-primary tracking-widest uppercase bg-primary-tint px-3 py-1 rounded-full border border-border-orange">
            Four Dedicated Portals
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink">
            Engineered for Every Healthcare Stakeholder
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Seamlessly synchronizing patients, specialist doctors, hospital clinic staff, and platform administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ROLES.map((r, i) => {
            const Icon = r.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-primary/50 hover:bg-white hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-6 group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-primary-tint text-primary flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-primary-deep border border-orange-200">
                      {r.badge}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold font-heading text-ink group-hover:text-primary transition-colors">
                      {r.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">{r.desc}</p>
                  </div>
                </div>

                <Link
                  to={r.link}
                  className="w-full py-2.5 rounded-xl font-bold bg-white text-ink border border-slate-200 hover:border-primary hover:text-primary text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <span>{r.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
