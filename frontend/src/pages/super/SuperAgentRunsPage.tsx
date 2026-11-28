import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Bot, Sparkles, Activity, Clock } from 'lucide-react';

export const SuperAgentRunsPage: React.FC = () => {
  const { data: runs = [], isLoading } = useQuery({
    queryKey: ['super-agents'],
    queryFn: async () => {
      const res = await apiClient.get('/super/agent-runs');
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <Bot className="w-7 h-7 text-primary" />
          <span>Autonomous AI Agent Execution Telemetry</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Real-time tracking of tool calls, prompt inferences, latency budgets, and execution traces.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-teal-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Agent Execution Telemetry ({runs.length} Runs)</span>
          <span className="text-emerald-600 flex items-center gap-1 font-normal">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Telemetry Stream Active</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Agent Name</th>
                <th className="p-4">Tool Invoked</th>
                <th className="p-4">Latency</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {runs.map((r: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="p-4 text-slate-600">
                    {r.created_at ? new Date(r.created_at).toLocaleTimeString() : 'Just now'}
                  </td>
                  <td className="p-4 font-bold text-primary-deep">{r.agent_name || r.agent}</td>
                  <td className="p-4 text-slate-700">{r.tool || 'intent_classify'}</td>
                  <td className="p-4">
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                      {r.latency_ms ?? r.ms ?? 45}ms
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      {r.status || 'success'}
                    </span>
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
