import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { doctorApi } from '@/api';
import { StatCard } from '@/components/common/StatCard';
import { BarChart3, Users, CheckCircle, Clock, Calendar } from 'lucide-react';

export const DoctorStatsPage: React.FC = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['doctor-stats'],
    queryFn: () => doctorApi.getStats(),
  });

  const weeklyData = stats?.weekly || [
    { day: 'Mon', count: 18 },
    { day: 'Tue', count: 24 },
    { day: 'Wed', count: 19 },
    { day: 'Thu', count: 22 },
    { day: 'Fri', count: 26 },
    { day: 'Sat', count: 14 },
    { day: 'Sun', count: 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-primary" />
          <span>Doctor Clinical KPIs & Performance</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Detailed metrics on patient throughput, average consultation durations, and weekly clinical velocity.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard title="Today Scheduled" value={stats?.today_total ?? 12} icon={Users} />
        <StatCard title="Completed" value={stats?.completed ?? 8} icon={CheckCircle} />
        <StatCard title="Waiting in Queue" value={stats?.waiting ?? 4} icon={Clock} highlight />
        <StatCard title="Avg Consult Duration" value={`${stats?.avg_consult_min ?? 15}m`} icon={Clock} />
      </div>

      {/* Weekly Throughput Bar Representation */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
        <h3 className="font-bold text-sm text-ink font-heading">Weekly Patient Consult Volume</h3>
        <div className="grid grid-cols-7 gap-3 items-end h-48 pt-6">
          {weeklyData.map((d: any) => {
            const heightPercent = Math.min(100, Math.max(10, (d.count / 30) * 100));
            return (
              <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-bold text-ink">{d.count}</span>
                <div
                  className="w-full max-w-[40px] bg-primary rounded-t-xl transition-all duration-500 hover:opacity-90"
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-[11px] font-bold text-muted">{d.day}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
