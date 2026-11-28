import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api';
import { Sparkles, AlertCircle, Info, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { AdminInsightsResponse, AdminInsightItem } from '@/types';

export const AdminInsightsPage: React.FC = () => {
  const { data, isLoading, refetch, isFetching } = useQuery<AdminInsightsResponse>({
    queryKey: ['admin-insights'],
    queryFn: () => adminApi.getInsights(),
  });

  const insights: AdminInsightItem[] = data?.insights || [];
  const generatedBy = data?.generated_by || 'rules';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-primary" />
            <span>AI Operational Bottleneck Insights</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Autonomous multi-agent telemetry detecting hospital queue bottlenecks and predicting congestion spikes.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Engine Generation Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
              generatedBy === 'gemini'
                ? 'bg-purple-50 text-purple-700 border-purple-200'
                : 'bg-primary-tint text-primary-deep border-teal-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Engine: {generatedBy === 'gemini' ? 'Google Gemini 3.8 Flash' : 'Deterministic Rules'}</span>
          </span>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-primary transition-colors"
            title="Refresh Insights"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Insights Cards */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : insights.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-muted text-xs border border-teal-100 shadow-sm">
          No active congestion bottlenecks detected. Hospital outpatient flow is operating within nominal thresholds.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {insights.map((item, idx) => {
            const isWarning = item.severity === 'warning';
            const isCritical = item.severity === 'critical';

            return (
              <div
                key={idx}
                className={`p-6 rounded-3xl bg-white border shadow-sm flex flex-col justify-between space-y-4 transition-all hover:shadow-md ${
                  isCritical
                    ? 'border-red-200 shadow-red-500/5'
                    : isWarning
                    ? 'border-amber-200 shadow-amber-500/5'
                    : 'border-teal-100'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                        isCritical
                          ? 'bg-red-100 text-red-800'
                          : isWarning
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.severity}
                    </span>
                    <span className="text-[10px] text-muted font-medium">Asiri Central OPD</span>
                  </div>

                  <h3 className="font-extrabold text-sm text-ink font-heading leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-primary tracking-wider">
                    Recommended Action:
                  </span>
                  <p className="text-xs font-semibold text-ink bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {item.recommendation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
