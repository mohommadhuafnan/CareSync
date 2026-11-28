import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { UserCheck, ShieldCheck, Clock, Calendar, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export const DoctorAvailabilityPage: React.FC = () => {
  const [isAvailable, setIsAvailable] = useState(true);
  const [sessionActive, setSessionActive] = useState(true);

  const availabilityMutation = useMutation({
    mutationFn: async (available: boolean) => {
      const res = await apiClient.patch('/doctor/availability', { available });
      return res.data;
    },
    onSuccess: (_, vars) => {
      setIsAvailable(vars);
      toast.success(vars ? 'You are marked as AVAILABLE for today.' : 'You are marked as UNAVAILABLE for today.');
    },
    onError: () => {
      toast.error('Failed to update availability status.');
    },
  });

  const sessionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.patch('/doctor/session');
      return res.data;
    },
    onSuccess: (data) => {
      setSessionActive(data.session_status === 'active');
      toast.success(`Clinic session status: ${data.session_status}`);
    },
    onError: () => {
      toast.error('Failed to toggle clinic session.');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <UserCheck className="w-7 h-7 text-primary" />
          <span>Doctor On-Duty Availability Console</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Manage your live clinic availability toggle and pause or resume your active consultation session.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Availability Toggle */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-extrabold text-base text-ink font-heading">General Clinic Availability</h3>
              <p className="text-xs text-muted mt-1">
                When active, your schedule is visible in the public catalog and AI agents can allocate bookings.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                isAvailable
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              {isAvailable ? 'AVAILABLE TODAY' : 'OFFLINE'}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Accept New OPD Bookings</span>
            <button
              onClick={() => availabilityMutation.mutate(!isAvailable)}
              disabled={availabilityMutation.isPending}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isAvailable ? 'bg-primary' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isAvailable ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Session Pause / Resume */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-extrabold text-base text-ink font-heading">Clinic Session Control</h3>
              <p className="text-xs text-muted mt-1">
                Pause your active queue when taking a lunch break or attending to emergency inpatient rounds.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                sessionActive
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {sessionActive ? 'SESSION ACTIVE' : 'SESSION PAUSED'}
            </span>
          </div>

          <button
            onClick={() => sessionMutation.mutate()}
            disabled={sessionMutation.isPending}
            className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-md transition-colors ${
              sessionActive
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {sessionActive ? 'Pause Clinic Session' : 'Resume Clinic Session'}
          </button>
        </div>
      </div>
    </div>
  );
};
