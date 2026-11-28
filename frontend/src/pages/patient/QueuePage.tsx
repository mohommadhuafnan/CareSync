import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { appointmentsApi } from '@/api';
import { Activity, Clock, AlertTriangle, ArrowRight, CheckCircle2, User, RefreshCw, QrCode, Download } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BookingConfirmedModal } from '@/components/appointments/BookingConfirmedModal';
import { useAuthStore } from '@/store/authStore';

export const PatientQueuePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [selectedApptId, setSelectedApptId] = useState<string | null>(id || null);
  const [modalOpen, setModalOpen] = useState(false);

  // Fetch patient's upcoming appointments
  const { data: appointments = [], isLoading: loadingAppts, refetch } = useQuery({
    queryKey: ['appointments', 'today'],
    queryFn: () => appointmentsApi.getMyAppointments('today'),
  });

  useEffect(() => {
    if (!selectedApptId && appointments.length > 0) {
      setSelectedApptId(appointments[0].id);
    }
  }, [appointments, selectedApptId]);

  const activeAppt = appointments.find((a) => a.id === selectedApptId) || appointments[0];

  const { data: queueStatus, isLoading: loadingQueue, refetch: refetchQueue } = useQuery({
    queryKey: ['queue', activeAppt?.id],
    queryFn: () => (activeAppt ? appointmentsApi.getQueueStatus(activeAppt.id) : null),
    enabled: !!activeAppt,
    refetchInterval: 10000,
  });

  if (loadingAppts) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <Activity className="w-7 h-7 text-primary" />
          <span>Live Outpatient Queue Tracker</span>
        </h1>
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!activeAppt) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-teal-100 shadow-sm text-center max-w-lg mx-auto space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-primary-tint text-primary flex items-center justify-center mx-auto">
          <Activity className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-ink font-heading">No Active Consultations Today</h2>
        <p className="text-xs text-muted leading-relaxed">
          You don't have an ongoing hospital consultation in the queue right now. You can book a new specialist appointment below.
        </p>
        <Link
          to="/patient/doctors"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md hover:bg-primary-hover transition-colors"
        >
          <span>Find Specialist Doctors</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const tokenNo = queueStatus?.token_no ?? activeAppt.token_no;
  const position = queueStatus?.position ?? activeAppt.queue.position;
  const estWait = queueStatus?.est_wait_min ?? activeAppt.queue.est_wait_min;
  const delayMin = queueStatus?.delay_min ?? activeAppt.delay_min ?? 0;
  const expectedTime = queueStatus?.expected_time ?? activeAppt.expected_time ?? activeAppt.start;
  const status = queueStatus?.status ?? activeAppt.status;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Activity className="w-7 h-7 text-primary" />
            <span>Live Outpatient Queue Tracker</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Real-time digital token positioning, delay notifications, and waiting time telemetry.
          </p>
        </div>

        <button
          onClick={() => {
            refetch();
            refetchQueue();
          }}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-primary transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Delay Alert Banner */}
      {delayMin > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-amber-900">Clinic Delay Reported by Doctor</h4>
            <p className="text-xs text-amber-800 mt-0.5">
              Dr. {activeAppt.doctor.name} is currently running {delayMin} minutes delayed due to extended clinical review of previous patients. Your expected consultation time is updated to <strong>{expectedTime}</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Main Queue Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Token Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm flex flex-col items-center justify-between text-center space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted tracking-wider">Your Digital Token</span>
            <div className="text-6xl sm:text-7xl font-extrabold text-primary font-heading tracking-tight">
              #{tokenNo}
            </div>
            <p className="text-xs font-semibold text-slate-600">{activeAppt.patient_name}</p>
          </div>

          {/* Progress Ring Simulation */}
          <div className="relative w-40 h-40 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-8 border-slate-100" />
            <div
              className="absolute inset-0 rounded-full border-8 border-primary border-t-transparent animate-spin-slow"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 70%)' }}
            />
            <div className="text-center z-10">
              <span className="text-2xl font-black text-ink">{position}</span>
              <span className="block text-[10px] font-bold text-muted uppercase">ahead of you</span>
            </div>
          </div>

          <div className="w-full pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-muted font-medium">Status</span>
            <StatusBadge status={status} />
          </div>

          {/* Contactless Check-in QR Slip Button */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full py-2.5 px-4 rounded-xl bg-teal-50 border border-teal-200 text-[#00A896] font-bold text-xs hover:bg-teal-100 flex items-center justify-center gap-2 transition-colors shadow-2xs"
          >
            <QrCode className="w-4 h-4" />
            <span>View Reception QR Code</span>
          </button>
        </div>

        {/* Live Metrics & Doctor Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-extrabold text-lg text-ink font-heading">{activeAppt.doctor.name}</h3>
                <p className="text-xs text-muted mt-0.5">{activeAppt.doctor.specialty} • {activeAppt.hospital.name}</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary-tint text-primary-deep border border-teal-100">
                Room 204
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>Estimated Wait</span>
                </span>
                <p className="text-2xl font-extrabold text-ink">{estWait} min</p>
                <p className="text-[11px] text-muted">Calculated dynamically based on real consult velocity</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>Expected Call Time</span>
                </span>
                <p className="text-2xl font-extrabold text-ink">{expectedTime}</p>
                <p className="text-[11px] text-muted">Scheduled start was {activeAppt.start}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-primary-tint/40 border border-teal-100 space-y-2">
              <h4 className="text-xs font-bold text-primary-deep uppercase tracking-wider">Patient Instructions</h4>
              <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4">
                <li>Please arrive at the clinic waiting lounge 15 minutes before your expected call time.</li>
                <li>Have your NIC / ID card and any previous clinical reports ready for the nurse.</li>
                <li>Your phone will ring with an automated SMS alert when you are 2 tokens away.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Pass Modal */}
      <BookingConfirmedModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        appointment={activeAppt}
        patientEmail={user?.email || 'your registered email'}
      />
    </div>
  );
};
