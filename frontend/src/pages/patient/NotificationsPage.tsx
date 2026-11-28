import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Bell, CheckCheck, Clock, AlertTriangle, Activity, Calendar, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

interface NotificationDoc {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  payload?: any;
}

export const PatientNotificationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const { data: notifications = [], isLoading } = useQuery<NotificationDoc[]>({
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

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.patch(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await apiClient.patch('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('All notifications marked as read.');
    },
  });

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.is_read;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Bell className="w-7 h-7 text-primary" />
            <span>Notifications & Delay Alerts</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Real-time notifications pushed via WebSockets for clinic delays, queue shifts, and appointment confirmations.
          </p>
        </div>

        {notifications.some((n) => !n.is_read) && (
          <button
            onClick={() => markAllReadMutation.mutate()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-primary transition-colors self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-primary" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setFilter('all')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            filter === 'all'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          All Notifications ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            filter === 'unread'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Unread ({notifications.filter((n) => !n.is_read).length})
        </button>
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-teal-100 shadow-sm text-center max-w-lg mx-auto space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary flex items-center justify-center mx-auto">
            <Bell className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-ink font-heading">No notifications found</h3>
          <p className="text-xs text-muted">You are up to date on all outpatient delays and queue shifts.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (!item.is_read) markReadMutation.mutate(item.id);
              }}
              className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                item.is_read
                  ? 'bg-white border-slate-100 text-slate-700'
                  : 'bg-primary-tint/50 border-teal-200 shadow-xs'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  item.type === 'delay'
                    ? 'bg-red-50 text-red-600'
                    : item.type === 'queue_update'
                    ? 'bg-primary text-white'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {item.type === 'delay' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : item.type === 'queue_update' ? (
                  <Activity className="w-5 h-5" />
                ) : (
                  <Calendar className="w-5 h-5" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-ink">{item.title}</h4>
                  <span className="text-[10px] text-muted shrink-0">
                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.message}</p>
              </div>

              {!item.is_read && (
                <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0 self-center" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
