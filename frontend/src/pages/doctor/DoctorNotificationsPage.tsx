import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Bell, Clock, AlertTriangle, Activity } from 'lucide-react';

export const DoctorNotificationsPage: React.FC = () => {
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/notifications/me');
        return res.data;
      } catch {
        return [];
      }
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <Bell className="w-7 h-7 text-primary" />
          <span>Doctor Clinical Notifications</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Patient arrivals, urgent queue notifications, and schedule announcements.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-teal-100 shadow-sm p-6 space-y-4">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-muted text-xs">
            No active clinical notifications. All clinic channels running on schedule.
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n: any) => (
              <div key={n.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">{n.title}</span>
                  <span className="text-[10px] text-muted">
                    {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-slate-600">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
