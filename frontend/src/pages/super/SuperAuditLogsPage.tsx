import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Sliders, ShieldCheck, Clock, User } from 'lucide-react';

export const SuperAuditLogsPage: React.FC = () => {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['super-audit'],
    queryFn: async () => {
      const res = await apiClient.get('/super/audit-logs');
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <Sliders className="w-7 h-7 text-primary" />
          <span>Security Audit Trail & Governance</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Immutable event ledger recording slot holds, clinical confirmations, cancellations, and access shifts.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-teal-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 text-xs font-bold text-slate-700">
          Showing Last {logs.length} Audit Events
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Action</th>
                <th className="p-4">Actor ID</th>
                <th className="p-4">Resource</th>
                <th className="p-4">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {logs.map((l: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="p-4 text-slate-600">
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span className="font-bold text-primary-deep bg-primary-tint px-2 py-0.5 rounded">
                      {l.action}
                    </span>
                  </td>
                  <td className="p-4 text-slate-700">{l.user_id || 'system'}</td>
                  <td className="p-4 text-muted">{l.resource || 'core'}</td>
                  <td className="p-4 text-slate-500 max-w-xs truncate">
                    {JSON.stringify(l.details || {})}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
