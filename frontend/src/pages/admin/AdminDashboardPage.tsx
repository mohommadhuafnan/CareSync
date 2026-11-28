import React from 'react';
import { StatCard } from '@/components/common/StatCard';
import { MOCK_ADMIN_DASHBOARD, MOCK_ADMIN_INSIGHTS } from '@/api/mock';
import {
  Calendar,
  Clock,
  Stethoscope,
  Activity,
  Sparkles,
  TrendingDown,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const AdminDashboardPage: React.FC = () => {
  const { today_appointments, avg_wait_min, active_doctors, congestion, hourly_load, wait_by_dept, no_show_rate } =
    MOCK_ADMIN_DASHBOARD;

  const congestionColor =
    congestion === 'low'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : congestion === 'medium'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <div className="space-y-8">
      {/* Header with Hospital Badge & Quick Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink">
              Hospital Operations Console
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary text-white">
              Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Asiri Central Hospital (Colombo 10) • Real-time outpatient load, wait queues, and predictive insights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${congestionColor}`}>
            <span className="w-2 h-2 rounded-full bg-current animate-ping" />
            <span>Congestion: {congestion}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
            No-Show Rate: <strong className="text-primary-deep">{no_show_rate}%</strong>
          </div>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Appointments"
          value={today_appointments}
          subtitle="Outpatient bookings"
          icon={Calendar}
          highlight
          trend={{ value: '+14% vs yesterday', positive: true }}
        />
        <StatCard
          title="Average Clinic Wait"
          value={`${avg_wait_min}m`}
          subtitle="Target: under 18 mins"
          icon={Clock}
          trend={{ value: '-60% via CareSync', positive: true }}
        />
        <StatCard
          title="Active Doctors on Duty"
          value={active_doctors}
          subtitle="Across 12 specialties"
          icon={Stethoscope}
        />
        <StatCard
          title="Live Queue Efficiency"
          value="98.4%"
          subtitle="On-time consultation rate"
          icon={Activity}
          trend={{ value: 'Peak Performance', positive: true }}
        />
      </div>

      {/* 2 Interactive Recharts Charts (Hourly Load & Dept Wait Times) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hourly Outpatient Load Area Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-orange-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-heading text-ink">Hourly Outpatient Load</h3>
              <p className="text-xs text-muted">Arrival clustering across clinical consulting hours</p>
            </div>
            <span className="text-xs font-bold text-primary px-2.5 py-1 rounded-lg bg-primary-tint">
              Today (24h)
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourly_load} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    borderColor: '#FED7AA',
                    boxShadow: '0 4px 12px rgba(249, 115, 22, 0.1)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Patients"
                  stroke="#F97316"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorLoad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Wait Time by Department Bar Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-orange-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-heading text-ink">Wait by Department</h3>
              <p className="text-xs text-muted">Average waiting minutes per clinic</p>
            </div>
            <span className="text-xs font-bold text-slate-700">Minutes</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wait_by_dept} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="dept" tick={{ fontSize: 10, fill: '#64748B' }} stroke="#E2E8F0" />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    borderColor: '#FED7AA',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="avg_wait" name="Avg Wait (min)" fill="#FB923C" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gemini AI Operational Insights Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white via-primary-tint/30 to-orange-50/50 border-2 border-border-orange shadow-orange-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-orange-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-md shadow-orange-500/25">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-heading text-ink flex items-center gap-2">
                <span>AI Operational Insights & Bottleneck Prevention</span>
              </h2>
              <p className="text-xs text-muted">Continuous clinic flow surveillance</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-primary-deep border border-border-orange shadow-sm">
              ✨ Powered by Gemini
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOCK_ADMIN_INSIGHTS.insights.map((insight, idx) => {
            const isWarning = insight.severity === 'warning';
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-orange-100 shadow-sm space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-ink flex items-center gap-1.5">
                      {isWarning ? (
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      )}
                      <span>{insight.title}</span>
                    </h4>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        isWarning ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {insight.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{insight.detail}</p>
                </div>

                <div className="p-3 rounded-xl bg-primary-tint/70 border border-orange-200/80 text-xs text-primary-deep font-medium">
                  <strong className="block text-[11px] text-slate-800 uppercase tracking-wider mb-0.5">
                    Recommended AI Action:
                  </strong>
                  {insight.recommendation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
