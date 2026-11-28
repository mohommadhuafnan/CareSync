import React from 'react';
import { StatCard } from '@/components/common/StatCard';
import { MOCK_ADMIN_DASHBOARD, MOCK_ADMIN_INSIGHTS } from '@/api/mock';
import { Calendar, Clock, Stethoscope, AlertTriangle, Sparkles, Activity } from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold font-heading text-ink">
          Asiri Central Hospital - Operations Console
        </h1>
        <p className="text-sm text-muted">Real-time clinic load, wait analytics, and AI operational insights.</p>
      </div>

      {/* Dashboard KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard title="Today's Outpatients" value={MOCK_ADMIN_DASHBOARD.today_appointments} icon={Calendar} highlight />
        <StatCard title="Average Clinic Wait" value={`${MOCK_ADMIN_DASHBOARD.avg_wait_min}m`} icon={Clock} />
        <StatCard title="Active Doctors" value={MOCK_ADMIN_DASHBOARD.active_doctors} icon={Stethoscope} />
        <StatCard title="Congestion Level" value="MEDIUM" icon={Activity} />
      </div>

      {/* Gemini AI Operational Insights */}
      <div className="p-6 rounded-2xl bg-white border border-border-orange shadow-orange-soft space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            <h2 className="text-base font-bold font-heading text-ink">
              AI Operational Bottleneck Insights
            </h2>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-tint text-primary-deep border border-border-orange">
            Powered by Gemini
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOCK_ADMIN_INSIGHTS.insights.map((insight, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-orange-50/50 border border-orange-100 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-ink">{insight.title}</h4>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                  {insight.severity}
                </span>
              </div>
              <p className="text-xs text-slate-600">{insight.detail}</p>
              <div className="pt-2 text-[11px] font-medium text-primary-deep border-t border-orange-200/60">
                <strong>Action:</strong> {insight.recommendation}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
