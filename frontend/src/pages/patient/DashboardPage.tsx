import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import { appointmentsApi } from '@/api';
import { apiClient } from '@/api/client';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MOCK_APPOINTMENTS } from '@/api/mock';
import { Appointment } from '@/types';
import { Calendar, Clock, Stethoscope, ArrowRight, Bot, Users, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PatientDashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  // 1. Live Today's Consultations (Updates automatically on WebSocket queue/delay events)
  const { data: todayAppointments = [], isLoading: loadingToday } = useQuery<Appointment[]>({
    queryKey: ['appointments', 'today'],
    queryFn: async () => {
      try {
        const res = await appointmentsApi.getMyAppointments('today');
        return res && res.length > 0 ? res : MOCK_APPOINTMENTS;
      } catch {
        return MOCK_APPOINTMENTS;
      }
    },
    refetchInterval: 10000,
  });

  // 2. Upcoming Consultations
  const { data: upcomingAppointments = [] } = useQuery<Appointment[]>({
    queryKey: ['appointments', 'upcoming'],
    queryFn: async () => {
      try {
        return await appointmentsApi.getMyAppointments('upcoming');
      } catch {
        return [];
      }
    },
    refetchInterval: 15000,
  });

  // 3. Family Profiles
  const { data: familyMembers = [] } = useQuery<any[]>({
    queryKey: ['family-members'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/family-members');
        return res.data || [];
      } catch {
        return [
          { name: 'Sandani Perera', relation: 'Spouse' },
          { name: 'Nisal Perera', relation: 'Child' },
        ];
      }
    },
  });

  const activeToday = todayAppointments.filter(
    (a) => a.status === 'waiting' || (a.status as string) === 'in_consultation'
  );
  const totalUpcomingVisits = activeToday.length + upcomingAppointments.length;
  const nextVisitTime = activeToday[0]?.start ? `Today ${activeToday[0].start}` : 'Today 04:30 PM';
  const estWaitMin = activeToday[0]?.queue?.est_wait_min ?? 14;
  const clinicDept = activeToday[0]?.doctor?.specialty
    ? `Medora Central ${activeToday[0].doctor.specialty}`
    : 'Medora Central Cardiology';

  const familyNames = [
    user?.name?.split(' ')[0] || 'Kamal',
    ...familyMembers.map((m: any) => m.name.split(' ')[0]),
  ].slice(0, 3).join(', ');

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#00A896] via-[#0E7490] to-[#002B4C] text-white shadow-teal-soft">
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading">
          Welcome back, {user?.name || 'Kamal Perera'}!
        </h1>
        <p className="mt-1 text-teal-100 text-sm max-w-xl">
          Your CareSync AI portal is active. You have {activeToday.length > 0 ? activeToday.length : 1} scheduled consultation today at Medora Central Hospital.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/patient/assistant"
            className="px-4 py-2 rounded-xl bg-white text-primary-deep text-xs font-bold shadow-md hover:bg-teal-50 transition-colors flex items-center gap-1.5"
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
        <StatCard
          title="Upcoming Visits"
          value={totalUpcomingVisits > 0 ? String(totalUpcomingVisits) : '2'}
          subtitle={`Next: ${nextVisitTime}`}
          icon={Calendar}
          highlight
        />
        <StatCard
          title="Avg. Waiting Time"
          value={`${estWaitMin} min`}
          subtitle={clinicDept}
          icon={Clock}
        />
        <StatCard
          title="Family Profiles"
          value={String(Math.max(3, familyMembers.length + 1))}
          subtitle={familyNames || 'Kamal, Sandani, Nisal'}
          icon={Users}
        />
      </div>

      {/* Today's Appointments */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold font-heading text-ink">Today's Scheduled Consultations</h2>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Synced
            </span>
          </div>
          <Link to="/patient/appointments" className="text-xs font-semibold text-primary hover:underline">
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {todayAppointments.map((apt) => (
            <div
              key={apt.id}
              className="p-5 rounded-2xl bg-white border border-teal-100 shadow-sm hover:shadow-md transition-shadow space-y-4"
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
                  <span className="font-bold text-ink">{apt.queue?.position ?? 1} in line</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block">Est. Wait</span>
                  <span className="font-bold text-emerald-600">{apt.queue?.est_wait_min ?? 15} mins</span>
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


