import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MOCK_APPOINTMENTS, MOCK_DOCTORS } from '@/api/mock';
import { Calendar, Clock, Stethoscope, ArrowRight, Bot, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PatientDashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-orange-500 via-primary to-amber-500 text-white shadow-orange-soft">
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading">
          Welcome back, {user?.name || 'Kamal'}!
        </h1>
        <p className="mt-1 text-orange-100 text-sm max-w-xl">
          Your CareSync AI portal is active. You have 1 scheduled consultation today at Asiri Central Hospital.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/patient/assistant"
            className="px-4 py-2 rounded-xl bg-white text-primary-deep text-xs font-bold shadow-md hover:bg-orange-50 transition-colors flex items-center gap-1.5"
          >
            <Bot className="w-4 h-4 text-primary" />
            <span>Ask AI Health Assistant</span>
          </Link>
          <Link
            to="/patient/doctors"
            className="px-4 py-2 rounded-xl bg-white/20 text-white text-xs font-bold border border-white/30 hover:bg-white/30 transition-colors flex items-center gap-1.5"
          >
            <Stethoscope className="w-4 h-4" />
            <span>Find Specialist Doctors</span>
          </Link>
        </div>
      </div>

      {/* Mini KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Upcoming Visits" value="2" subtitle="Next: Today 04:30 PM" icon={Calendar} highlight />
        <StatCard title="Avg. Waiting Time" value="14 min" subtitle="Asiri Central Cardiology" icon={Clock} />
        <StatCard title="Family Profiles" value="3" subtitle="Kamal, Sandani, Nisal" icon={Users} />
      </div>

      {/* Today's Appointments */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold font-heading text-ink">Today's Scheduled Consultations</h2>
          <Link to="/patient/appointments" className="text-xs font-semibold text-primary hover:underline">
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOCK_APPOINTMENTS.map((apt) => (
            <div
              key={apt.id}
              className="p-5 rounded-2xl bg-white border border-orange-100 shadow-sm hover:shadow-md transition-shadow space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-sm text-ink">{apt.doctor.name}</h3>
                  <p className="text-xs text-muted">{apt.doctor.specialty} • {apt.hospital.name}</p>
                </div>
                <StatusBadge status={apt.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-primary-tint/60 text-xs">
                <div>
                  <span className="text-[10px] text-muted block">Token</span>
                  <span className="font-extrabold text-primary-deep text-base">#{apt.token_no}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block">Live Position</span>
                  <span className="font-bold text-ink">{apt.queue.position} in line</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block">Est. Wait</span>
                  <span className="font-bold text-emerald-600">{apt.queue.est_wait_min} mins</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-slate-600">Fee: Rs. {apt.fee} LKR</span>
                <Link
                  to={`/patient/queue/${apt.id}`}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover transition-colors flex items-center gap-1"
                >
                  <span>Track Live Queue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
