import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { doctorApi } from '@/api';
import { AlertTriangle, Clock, Send, Calendar, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export const DoctorDelaysPage: React.FC = () => {
  const [minutes, setMinutes] = useState(20);
  const [reason, setReason] = useState('Extended cardiac catheterization procedure at Cath Lab');
  const [rescheduleAptId, setRescheduleAptId] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('');

  const { data: appointments = [] } = useQuery({
    queryKey: ['doctor-today'],
    queryFn: () => doctorApi.getToday(),
  });

  const delayMutation = useMutation({
    mutationFn: async () => {
      return await doctorApi.reportDelay(minutes, reason);
    },
    onSuccess: (data) => {
      toast.success(data.message || `Delay of ${minutes} minutes broadcast to all waiting patients and hospital monitors!`);
    },
    onError: () => {
      toast.error('Failed to broadcast clinic delay.');
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post('/doctor/reschedule-request', {
        appointment_id: rescheduleAptId,
        reason: rescheduleReason,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Reschedule request logged. Front desk will contact patient.');
      setRescheduleAptId('');
      setRescheduleReason('');
    },
    onError: () => {
      toast.error('Failed to submit reschedule request.');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <AlertTriangle className="w-7 h-7 text-primary" />
          <span>Clinic Delays & Reschedule Requests</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Instantly broadcast clinical delays across all waiting patients' phones and digital hospital monitors.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Broadcast Delay Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Clock className="w-5 h-5 text-amber-600" />
            <h3 className="text-base font-bold text-ink font-heading">Broadcast Clinic Delay Alert</h3>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              delayMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Estimated Delay Duration (Minutes)
              </label>
              <div className="flex gap-2">
                {[10, 15, 20, 30, 45].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMinutes(m)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      minutes === m
                        ? 'bg-primary text-white border-primary shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-primary'
                    }`}
                  >
                    +{m}m
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Clinical Reason for Delay
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              disabled={delayMutation.isPending}
              className="w-full py-3.5 rounded-xl bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{delayMutation.isPending ? 'Broadcasting...' : `Broadcast ${minutes}-Min Delay to Queue`}</span>
            </button>
          </form>
        </div>

        {/* Reschedule Request Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calendar className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-ink font-heading">Submit Patient Reschedule Request</h3>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!rescheduleAptId) {
                toast.error('Select a patient to reschedule.');
                return;
              }
              rescheduleMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Patient Appointment
              </label>
              <select
                value={rescheduleAptId}
                onChange={(e) => setRescheduleAptId(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">-- Choose appointment --</option>
                {appointments.map((a: any) => (
                  <option key={a.id} value={a.id}>
                    Token #{a.token_no}: {a.patient_name} ({a.start} - {a.end})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Reason for Reschedule
              </label>
              <textarea
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                placeholder="Doctor called to emergency surgery or conference..."
                rows={3}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              disabled={rescheduleMutation.isPending}
              className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-hover shadow-md transition-colors"
            >
              {rescheduleMutation.isPending ? 'Logging request...' : 'Submit Reschedule Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
