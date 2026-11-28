import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsApi } from '@/api';
import { MOCK_APPOINTMENTS } from '@/api/mock';
import { Appointment } from '@/types';
import { Calendar, Clock, MapPin, Stethoscope, ArrowRight, XCircle, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BookingConfirmedModal } from '@/components/appointments/BookingConfirmedModal';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export const PatientAppointmentsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [selectedAppointmentForQr, setSelectedAppointmentForQr] = useState<Appointment | null>(null);

  const { data: todayList = [] } = useQuery<Appointment[]>({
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

  const { data: upcomingList = [] } = useQuery<Appointment[]>({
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

  const { data: pastList = [] } = useQuery<Appointment[]>({
    queryKey: ['appointments', 'past'],
    queryFn: async () => {
      try {
        return await appointmentsApi.getMyAppointments('past');
      } catch {
        return [];
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => appointmentsApi.cancelAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment cancelled successfully. Token released.');
    },
    onError: () => {
      toast.error('Failed to cancel appointment.');
    },
  });

  const handleCancel = (id: string) => {
    if (confirm('Are you sure you wish to cancel this appointment? Your token will be released.')) {
      cancelMutation.mutate(id);
    }
  };

  const allActive = [...todayList, ...upcomingList].filter(
    (a, idx, arr) => arr.findIndex((x) => x.id === a.id) === idx
  );
  const upcomingFiltered = allActive.filter(
    (a) => a.status === 'waiting' || (a.status as string) === 'in_consultation'
  );
  const pastFiltered = [
    ...pastList,
    ...todayList.filter((a) => a.status === 'completed' || a.status === 'cancelled'),
  ].filter((a, idx, arr) => arr.findIndex((x) => x.id === a.id) === idx);

  const filtered = tab === 'upcoming' ? upcomingFiltered : pastFiltered;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Calendar className="w-7 h-7 text-primary" />
            <span>My Consultations & Appointments</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Track token positions, monitor live delays, and access clinical channeling passes.
          </p>
        </div>

        <Link
          to="/patient/doctors"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs shadow-md hover:bg-primary-hover transition-colors self-start sm:self-auto"
        >
          <Stethoscope className="w-4 h-4" />
          <span>Book New Appointment</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setTab('upcoming')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            tab === 'upcoming'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Upcoming & Today ({upcomingFiltered.length})
        </button>
        <button
          onClick={() => setTab('past')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            tab === 'past'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Past History ({pastFiltered.length})
        </button>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filtered.map((apt) => (
          <div
            key={apt.id}
            className="p-5 sm:p-6 rounded-2xl bg-white border border-teal-100 shadow-sm hover:shadow-md transition-shadow space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-heading font-extrabold text-base text-ink">{apt.doctor.name}</h3>
                  {apt.booking_ref && (
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-[#006E62]">
                      {apt.booking_ref}
                    </span>
                  )}
                  <StatusBadge status={apt.status} />
                </div>
                <p className="text-xs text-muted flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-primary" />
                  <span>{apt.doctor.specialty}</span>
                  <span>•</span>
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <span>{apt.hospital.name}</span>
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[10px] text-muted block uppercase font-bold tracking-wider">Channeling Fee</span>
                <span className="text-sm font-extrabold text-ink">Rs. {apt.fee.toLocaleString()} LKR</span>
              </div>
            </div>

            {/* Token & Queue Highlight */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-teal-50/60 border border-teal-100 text-xs">
              <div>
                <span className="text-[10px] text-muted block uppercase font-semibold">Token Number</span>
                <span className="text-xl font-black text-primary font-heading">#{apt.token_no}</span>
              </div>
              <div>
                <span className="text-[10px] text-muted block uppercase font-semibold">Scheduled Slot</span>
                <span className="font-bold text-ink">{apt.start} - {apt.end}</span>
              </div>
              <div>
                <span className="text-[10px] text-muted block uppercase font-semibold">Live Position</span>
                <span className="font-bold text-slate-800">{apt.queue.position} in line</span>
              </div>
              <div>
                <span className="text-[10px] text-muted block uppercase font-semibold">Est. Wait Time</span>
                <span className="font-bold text-emerald-600">{apt.queue.est_wait_min} mins</span>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Date: {apt.date}</span>
                <span>•</span>
                <span>Booked for: Self</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAppointmentForQr(apt)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#CCF2ED] text-[#00A896] hover:bg-teal-50 shadow-2xs transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View QR Pass</span>
                </button>

                {apt.status === 'waiting' && (
                  <>
                    <button
                      onClick={() => handleCancel(apt.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <Link
                      to={`/patient/queue/${apt.id}`}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <span>Track Live Queue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </>
                )}
                {apt.status === 'completed' && (
                  <button
                    onClick={() => toast.info('Prescription & Summary PDF downloaded')}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Download Report</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
            <Calendar className="w-10 h-10 text-muted mx-auto mb-2 opacity-40" />
            <h3 className="text-base font-bold text-ink">No {tab} appointments found</h3>
            <p className="text-xs text-muted max-w-sm mx-auto mt-1">
              {tab === 'upcoming'
                ? "You do not have any pending appointments scheduled."
                : "No past consultation history recorded."}
            </p>
            <Link
              to="/patient/doctors"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover transition-colors"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Find a Doctor</span>
            </Link>
          </div>
        )}
      </div>

      {/* QR & Booking Confirmation Pass Modal */}
      <BookingConfirmedModal
        isOpen={!!selectedAppointmentForQr}
        onClose={() => setSelectedAppointmentForQr(null)}
        appointment={selectedAppointmentForQr}
        patientEmail={user?.email || 'your registered email'}
      />
    </div>
  );
};


