import React from 'react';
import {
  Bot,
  Search,
  Activity,
  Receipt,
  CalendarSync,
  AlertTriangle,
  Languages,
  BarChart3,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURES = [
  {
    title: 'Autonomous AI Assistant',
    desc: 'Conversational triage, doctor discovery, and slot booking in natural language.',
    icon: Bot,
    link: '/patient/assistant',
  },
  {
    title: 'Specialist Doctor Directory',
    desc: 'Instant search across top consultants at all 6 Asiri Health hospitals.',
    icon: Search,
    link: '/patient/doctors',
  },
  {
    title: 'Live Outpatient Queue Tracking',
    desc: 'Real-time digital token countdown with estimated wait minutes and delay warnings.',
    icon: Activity,
    link: '/patient',
  },
  {
    title: 'Instant Transparent Quotations',
    desc: 'Itemized fee breakdown in LKR with hospital facility fees and diagnostic estimates.',
    icon: Receipt,
    link: '/patient/doctors',
  },
  {
    title: 'Smart Autonomous Rescheduling',
    desc: 'Instant 1-click slot rescheduling with automatic waiting-list standby backfill.',
    icon: CalendarSync,
    link: '/patient/appointments',
  },
  {
    title: 'Real-Time Clinic Delay Broadcasts',
    desc: 'Doctors broadcast unexpected delays, updating patients via WebSocket & SMS before they travel.',
    icon: AlertTriangle,
    link: '/doctor',
  },
  {
    title: 'Trilingual Healthcare (EN / SI / TA)',
    desc: 'Native speech and text recognition supporting English, Sinhala (සිංහල), and Tamil (தமிழ்).',
    icon: Languages,
    link: '/patient/assistant',
  },
  {
    title: 'Hospital Operational Analytics',
    desc: 'Real-time clinic load monitoring and bottleneck predictions powered by Gemini AI.',
    icon: BarChart3,
    link: '/admin',
  },
];

export const FeaturesGrid: React.FC = () => {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-primary tracking-widest uppercase bg-primary-tint px-3 py-1 rounded-full border border-border-orange">
            Comprehensive Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink">
            Engineered to Solve Hospital Waiting Bottlenecks
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Eight integrated healthcare coordination capabilities built into a single, unified platform.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-primary/50 hover:bg-white hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5 group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary-tint text-primary flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold font-heading text-ink group-hover:text-primary transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">{feat.desc}</p>
                  </div>
                </div>

                <Link
                  to={feat.link}
                  className="text-xs font-bold text-primary flex items-center gap-1 hover:gap-2 transition-all pt-2"
                >
                  <span>Learn More</span>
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
