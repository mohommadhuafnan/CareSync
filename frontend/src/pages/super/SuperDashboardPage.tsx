import React from 'react';
import { StatCard } from '@/components/common/StatCard';
import { MOCK_SUPER_STATS } from '@/api/mock';
import { Building2, Stethoscope, Users, Calendar, Bot } from 'lucide-react';

export const SuperDashboardPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold font-heading text-ink">
          ZENO CareSync Platform Administration
        </h1>
        <p className="text-sm text-muted">
          Cross-hospital network telemetry, RBAC, and autonomous AI agents.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard title="Onboarded Hospitals" value={MOCK_SUPER_STATS.total_hospitals} icon={Building2} />
        <StatCard title="Active Doctors" value={MOCK_SUPER_STATS.total_doctors} icon={Stethoscope} />
        <StatCard title="Registered Patients" value={MOCK_SUPER_STATS.total_patients} icon={Users} />
        <StatCard title="Total Appointments" value={MOCK_SUPER_STATS.total_appointments} icon={Calendar} highlight />
      </div>

      {/* Multi-agent telemetry preview */}
      <div className="p-6 rounded-2xl bg-white border border-teal-100 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          <h2 className="text-base font-bold font-heading text-ink">
            7 Autonomous AI Agents Roster & Health
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { name: 'Master Orchestrator', role: 'Clinical triage & intent dispatcher', status: 'Healthy', latency: '42ms' },
            { name: 'Doctor Discovery Agent', role: 'Cross-hospital specialty search', status: 'Healthy', latency: '85ms' },
            { name: 'Smart Scheduling Agent', role: 'Real-time slot matching & wait avoidance', status: 'Healthy', latency: '64ms' },
            { name: 'Quotation Agent', role: 'Itemized LKR transparent fee calculator', status: 'Healthy', latency: '38ms' },
            { name: 'Booking Agent', role: 'Instant token generation & lock', status: 'Healthy', latency: '72ms' },
            { name: 'Queue Monitoring Agent', role: 'Live token tracking & delay broadcaster', status: 'Healthy', latency: '28ms' },
          ].map((agent, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <div className="flex items-center justify-between font-bold text-ink">
                <span>{agent.name}</span>
                <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-semibold">
                  {agent.latency}
                </span>
              </div>
              <p className="text-[11px] text-muted">{agent.role}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


