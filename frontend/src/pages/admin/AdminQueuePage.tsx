import React, { useState } from 'react';
import { MOCK_DOCTORS, MOCK_APPOINTMENTS } from '@/api/mock';
import { Activity, Clock, AlertTriangle, CheckCircle, User, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export const AdminQueuePage: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      toast.success('Live queue status synchronized with Asiri Central clinic servers.');
    }, 400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Activity className="w-6 h-6 text-primary animate-pulse" />
            <span>Live Clinic Queue Monitor</span>
          </h1>
          <p className="text-xs text-muted">
            Real-time outpatient queues, delay warnings, and consultation tracking across hospital rooms.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:border-primary text-slate-700 shadow-sm transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-primary ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Live Queues</span>
        </button>
      </div>

      {/* Per-Doctor Queue Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_DOCTORS.map((doc, idx) => {
          const isDelayed = idx === 1; // Example delay indicator
          return (
            <div
              key={doc.id}
              className={`bg-white rounded-3xl p-5 border shadow-sm space-y-4 ${
                isDelayed ? 'border-red-200 ring-1 ring-red-200' : 'border-slate-200'
              }`}
            >
              {/* Doctor Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-sm text-ink">{doc.name}</h3>
                  <p className="text-[11px] text-muted">{doc.specialty} • Room {200 + idx}</p>
                </div>
                {isDelayed ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    +15m Delay
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    On Schedule
                  </span>
                )}
              </div>

              {/* Current Serving & Est Wait */}
              <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-slate-50 text-xs">
                <div>
                  <span className="text-[10px] text-muted block uppercase">Now Serving</span>
                  <span className="text-base font-extrabold text-primary-deep">Token #4</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block uppercase">Est. Wait Time</span>
                  <span className="text-sm font-bold text-slate-800">{isDelayed ? '22 mins' : '8 mins'}</span>
                </div>
              </div>

              {/* Waiting Tokens List */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-muted uppercase tracking-wider block">
                  Waiting Patients (4 in line)
                </span>

                {[
                  { token: 5, name: 'Saman Jayasinghe', wait: '8m', status: 'Next In Line' },
                  { token: 6, name: 'Kamal Perera', wait: '14m', status: 'Waiting' },
                  { token: 7, name: 'Nimali Fernando', wait: '24m', status: 'Waiting' },
                  { token: 8, name: 'Rohan Silva', wait: '32m', status: 'Arriving' },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-100 text-xs hover:border-teal-200 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-primary-tint text-primary-deep font-bold flex items-center justify-center text-[10px]">
                        #{item.token}
                      </span>
                      <span className="font-semibold text-slate-800 text-[11px]">{item.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted">{item.wait}</span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          i === 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


