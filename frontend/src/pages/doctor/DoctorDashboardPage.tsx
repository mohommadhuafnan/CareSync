import React from 'react';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MOCK_APPOINTMENTS, MOCK_DOCTOR_STATS } from '@/api/mock';
import { Users, CheckCircle, Clock, Pause, Play, AlertTriangle } from 'lucide-react';

export const DoctorDashboardPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-ink">
            Dr. Anura Bandara - Clinic Console
          </h1>
          <p className="text-sm text-muted">
            Consultant Cardiologist • Asiri Central Hospital (Room 204)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors">
            <Pause className="w-3.5 h-3.5" />
            <span>Pause Clinic Session</span>
          </button>
          <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Report Delay</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard title="Total Scheduled" value={MOCK_DOCTOR_STATS.today_total} icon={Users} />
        <StatCard title="Completed" value={MOCK_DOCTOR_STATS.completed} icon={CheckCircle} />
        <StatCard title="Waiting in Queue" value={MOCK_DOCTOR_STATS.waiting} icon={Clock} highlight />
        <StatCard title="Avg Consult Time" value={`${MOCK_DOCTOR_STATS.avg_consult_min}m`} icon={Clock} />
      </div>

      {/* Waiting List Queue */}
      <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-sm space-y-4">
        <h2 className="text-base font-bold font-heading text-ink">Active Patient Queue</h2>
        <div className="space-y-3">
          {MOCK_APPOINTMENTS.map((apt) => (
            <div
              key={apt.id}
              className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary text-white font-extrabold flex items-center justify-center">
                  #{apt.token_no}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-ink">{apt.patient_name}</h4>
                  <p className="text-xs text-muted">Slot: {apt.start} - {apt.end} • Booked for Self</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge status={apt.status} />
                <button className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover shadow-sm">
                  Call Next Patient
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
