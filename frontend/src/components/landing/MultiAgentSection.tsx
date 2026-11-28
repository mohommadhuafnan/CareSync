import React from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Search,
  CalendarCheck2,
  Receipt,
  CheckCircle,
  Activity,
  BellRing,
  Sparkles,
} from 'lucide-react';

export const MultiAgentSection: React.FC = () => {
  const agents = [
    {
      name: 'Doctor Discovery Agent',
      icon: Search,
      role: 'Cross-hospital specialty & clinician matching',
      latency: '85ms',
      tool: 'search_doctors_by_specialty',
      position: 'top-left',
    },
    {
      name: 'Smart Scheduling Agent',
      icon: CalendarCheck2,
      role: 'Earliest slot selection to minimize clinic wait',
      latency: '64ms',
      tool: 'find_earliest_available_slot',
      position: 'top-right',
    },
    {
      name: 'Quotation Agent',
      icon: Receipt,
      role: 'Itemized transparent billing in LKR',
      latency: '38ms',
      tool: 'calculate_itemized_estimate',
      position: 'mid-left',
    },
    {
      name: 'Booking Agent',
      icon: CheckCircle,
      role: 'Direct appointment & token reservation',
      latency: '72ms',
      tool: 'lock_appointment_slot',
      position: 'mid-right',
    },
    {
      name: 'Queue Monitoring Agent',
      icon: Activity,
      role: 'Real-time outpatient queue position broadcaster',
      latency: '28ms',
      tool: 'stream_queue_updates',
      position: 'bottom-left',
    },
    {
      name: 'Notification Agent',
      icon: BellRing,
      role: 'Multi-lingual SMS & WebSocket alerts',
      latency: '45ms',
      tool: 'dispatch_client_notifications',
      position: 'bottom-right',
    },
  ];

  return (
    <section id="agents" className="py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint text-primary-deep text-xs font-bold border border-border-orange">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Autonomous Intelligence Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink">
            7 Autonomous AI Agents Working in Unison
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            CareSync AI eliminates hospital delays with a central Master Orchestrator coordinating 6 dedicated specialist agents with sub-100ms latency.
          </p>
        </div>

        {/* Multi-Agent Orchestration Diagram */}
        <div className="relative p-8 sm:p-14 rounded-3xl bg-gradient-to-b from-primary-tint/40 via-white to-orange-50/30 border border-orange-100 shadow-orange-soft">
          {/* Animated Background Mesh */}
          <div className="absolute inset-0 bg-[radial-gradient(#F97316_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />

          {/* Center: Master Orchestrator */}
          <div className="relative z-10 flex flex-col items-center justify-center my-6">
            <motion.div
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-primary to-amber-500 shadow-xl shadow-orange-500/30 flex flex-col items-center justify-center text-white p-3 text-center border-4 border-white"
            >
              <Brain className="w-8 h-8 sm:w-10 sm:h-10 text-white mb-1" />
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider">
                Master Orchestrator
              </span>
            </motion.div>
            <span className="mt-2 text-xs font-bold text-primary-deep bg-white px-3 py-1 rounded-full border border-orange-200 shadow-sm">
              Clinical Intent & Triage Hub
            </span>
          </div>

          {/* Surrounding Specialist Agents Grid */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
            {agents.map((ag, i) => {
              const Icon = ag.icon;
              return (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/50 transition-all space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ⚡ {ag.latency}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold font-heading text-ink group-hover:text-primary transition-colors">
                      {ag.name}
                    </h4>
                    <p className="text-xs text-muted mt-1 leading-relaxed">{ag.role}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>Tool:</span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-medium">
                      {ag.tool}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
