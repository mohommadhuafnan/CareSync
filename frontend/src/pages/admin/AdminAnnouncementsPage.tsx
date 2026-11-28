import React, { useState } from 'react';
import { Bell, Plus, Send, Users, ShieldAlert, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export const AdminAnnouncementsPage: React.FC = () => {
  const [announcements, setAnnouncements] = useState([
    {
      id: 'anc-1',
      title: 'Cardiac Cath-Lab Routine Maintenance Scheduled for Sunday 2 AM',
      audience: 'All Clinical Staff & Doctors',
      date: '2026-11-28 09:30 AM',
      priority: 'High',
    },
    {
      id: 'anc-2',
      title: 'CareSync AI Standby Backfill Active for Saturday Outpatient Clinics',
      audience: 'Hospital Staff & Patients',
      date: '2026-11-27 04:15 PM',
      priority: 'Normal',
    },
  ]);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('All');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return toast.error('Announcement title is required');

    const newAnc = {
      id: 'anc-' + Date.now(),
      title,
      audience,
      date: 'Just now',
      priority: 'Normal',
    };
    setAnnouncements([newAnc, ...announcements]);
    setTitle('');
    setMessage('');
    toast.success('Announcement broadcast to Asiri Central network.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold font-heading text-ink">Hospital Announcements & Notices</h1>
        <p className="text-xs text-muted">Broadcast urgent notices, clinic adjustments, and hospital updates.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Create Announcement Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Bell className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-bold font-heading text-ink">Create Hospital Notice</h3>
          </div>

          <form onSubmit={handlePost} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Notice Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Pediatric Clinic Moved to Room 302"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Audience Target
              </label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary bg-white text-xs font-semibold"
              >
                <option value="All">All Hospital Users & Staff</option>
                <option value="Doctors">Doctors & Clinical Specialists Only</option>
                <option value="Patients">Registered Outpatients</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Notice Content
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Details of the announcement..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold bg-primary text-white text-xs shadow-md shadow-orange-500/25 hover:bg-primary-hover transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast Notice</span>
            </button>
          </form>
        </div>

        {/* Announcements List */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-bold font-heading text-ink">Published Notices ({announcements.length})</h3>

          <div className="space-y-3">
            {announcements.map((anc) => (
              <div
                key={anc.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2 hover:border-orange-200 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-tint text-primary-deep">
                    Target: {anc.audience}
                  </span>
                  <span className="text-[10px] text-muted">{anc.date}</span>
                </div>
                <h4 className="text-sm font-bold text-ink">{anc.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
