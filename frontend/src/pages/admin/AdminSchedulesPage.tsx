import React, { useState } from 'react';
import { MOCK_DOCTORS } from '@/api/mock';
import { Calendar, Clock, Plus, Sparkles, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export const AdminSchedulesPage: React.FC = () => {
  const [selectedDoctor, setSelectedDoctor] = useState(MOCK_DOCTORS[0].id);
  const [date, setDate] = useState('2026-11-28');
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('19:00');
  const [slotMinutes, setSlotMinutes] = useState(15);

  // Generate Slots preview
  const generatePreview = () => {
    const slots = [];
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);

    let currentMin = startH * 60 + startM;
    const endTotalMin = endH * 60 + endM;

    let index = 1;
    while (currentMin + slotMinutes <= endTotalMin) {
      const h1 = Math.floor(currentMin / 60).toString().padStart(2, '0');
      const m1 = (currentMin % 60).toString().padStart(2, '0');
      const nextMin = currentMin + slotMinutes;
      const h2 = Math.floor(nextMin / 60).toString().padStart(2, '0');
      const m2 = (nextMin % 60).toString().padStart(2, '0');

      slots.push({
        token: index,
        start: `${h1}:${m1}`,
        end: `${h2}:${m2}`,
      });
      currentMin += slotMinutes;
      index++;
    }
    return slots;
  };

  const previewSlots = generatePreview();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Generated ${previewSlots.length} consultation slots for clinic.`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold font-heading text-ink">Clinic Schedule Generator</h1>
        <p className="text-xs text-muted">Generate automated, buffer-optimized outpatient slots for doctors.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Schedule Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Calendar className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-bold font-heading text-ink">Schedule Parameters</h3>
          </div>

          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Consultant Doctor
              </label>
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary bg-white text-xs font-semibold"
              >
                {MOCK_DOCTORS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Clinic Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Slot Length (Minutes)
              </label>
              <select
                value={slotMinutes}
                onChange={(e) => setSlotMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary bg-white text-xs font-semibold"
              >
                <option value={10}>10 minutes (High volume)</option>
                <option value={15}>15 minutes (Standard Asiri recommended)</option>
                <option value={20}>20 minutes (Comprehensive cardiology/neuro)</option>
                <option value={30}>30 minutes (Specialized surgical consult)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold bg-primary text-white text-xs shadow-md shadow-orange-500/25 hover:bg-primary-hover transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Generate & Publish Schedule</span>
            </button>
          </form>
        </div>

        {/* Right: Live Slots Visual Preview */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold font-heading text-ink flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>Generated Slots Preview ({previewSlots.length} Total Tokens)</span>
              </h3>
              <p className="text-xs text-muted">Estimated outpatient flow with autonomous CareSync queue buffering.</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              Buffer: 2m auto-stagger
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-96 overflow-y-auto p-1">
            {previewSlots.map((s) => (
              <div
                key={s.token}
                className="p-3 rounded-2xl bg-primary-tint/50 border border-orange-100 hover:border-primary transition-colors space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-primary-deep">Token #{s.token}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-white px-1.5 py-0.5 rounded shadow-sm">
                    Open
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-600 font-medium">
                  <Clock className="w-3 h-3 text-muted" />
                  <span>{s.start} - {s.end}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
