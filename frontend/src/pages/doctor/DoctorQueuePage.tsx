import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doctorApi, appointmentsApi } from '@/api';
import { Users, Play, CheckCircle2, Clock, Activity, AlertCircle, RefreshCw, QrCode } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { toast } from 'sonner';

export const DoctorQueuePage: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: appointments = [], isLoading, refetch } = useQuery({
    queryKey: ['doctor-today'],
    queryFn: () => doctorApi.getToday(),
    refetchInterval: 8000,
  });

  const startMutation = useMutation({
    mutationFn: (id: string) => doctorApi.startAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-today'] });
      toast.success('Patient consultation started.');
    },
  });

  const checkInMutation = useMutation({
    mutationFn: (id: string) => appointmentsApi.checkInAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-today'] });
      toast.success('Patient marked as checked-in.');
    },
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => doctorApi.completeAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-today'] });
      toast.success('Patient consultation completed. Token released.');
    },
  });

  const waitingPatients = appointments.filter((a: any) => a.status === 'waiting');
  const inConsult = appointments.find((a: any) => a.status === 'in_consultation');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Users className="w-7 h-7 text-primary" />
            <span>Active Clinic Patient Queue</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Real-time outpatient consultation sequencer, call next patient, and consult duration tracker.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-primary transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Active Consultation Spotlight */}
      {inConsult && (
        <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-extrabold text-2xl flex items-center justify-center">
              #{inConsult.token_no}
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                Currently In Consultation Room
              </span>
              <h3 className="text-lg font-extrabold text-ink">{inConsult.patient_name}</h3>
              <p className="text-xs text-muted">Slot: {inConsult.start} - {inConsult.end}</p>
            </div>
          </div>

          <button
            onClick={() => completeMutation.mutate(inConsult.id)}
            disabled={completeMutation.isPending}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md hover:bg-emerald-700 transition-colors self-start sm:self-auto"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Complete Consultation</span>
          </button>
        </div>
      )}

      {/* Queue Table */}
      <div className="bg-white rounded-3xl border border-teal-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-ink font-heading">
            Waiting Queue ({waitingPatients.length} Patients)
          </h3>
          <span className="text-xs text-muted">Sorted strictly by scheduled slot and digital token</span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="p-12 text-center text-muted text-xs">
            No patients registered in today's clinic schedule.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((apt: any) => (
              <div
                key={apt.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                    #{apt.token_no}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-ink">{apt.patient_name}</h4>
                    <p className="text-xs text-muted">
                      Time Slot: {apt.start} - {apt.end} • {apt.booked_for?.type === 'family' ? 'Family Member' : 'Self'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={apt.status} />

                  {apt.status === 'waiting' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => checkInMutation.mutate(apt.id)}
                        disabled={checkInMutation.isPending}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-50 border border-teal-200 text-[#00A896] font-bold text-xs hover:bg-teal-100 shadow-2xs transition-colors"
                        title="Mark patient as checked in at clinic"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Check-in</span>
                      </button>

                      <button
                        onClick={() => startMutation.mutate(apt.id)}
                        disabled={startMutation.isPending}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-hover shadow-sm transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Call Patient</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
