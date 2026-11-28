import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Logo } from '@/components/common/Logo';
import { Bot, Clock, QrCode, Sparkles } from 'lucide-react';
import { ParticleField } from './ParticleField';

interface GlassPanelProps {
  mode: 'login' | 'register';
  onToggleMode: () => void;
  isCompactMobile?: boolean;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({ mode, onToggleMode, isCompactMobile = false }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Motion values for cursor spotlight on desktop
  const mouseX = useMotionValue(200);
  const mouseY = useMotionValue(200);

  const springX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const rotateX = useTransform(springY, [0, 700], [3, -3]);
  const rotateY = useTransform(springX, [0, 700], [-3, 3]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const benefits = [
    {
      icon: Bot,
      title: 'Autonomous Multi-Agent Care',
      desc: 'Gemini AI recommends top doctors and secures instant booking slots.',
    },
    {
      icon: Clock,
      title: 'Live Wait Times & Delay Alerts',
      desc: 'Real-time telemetry slashes hospital waiting room delays by up to 70%.',
    },
    {
      icon: QrCode,
      title: 'Signed QR Reception Check-in',
      desc: 'Contactless cryptographic check-in directly at clinic reception desks.',
    },
  ];

  // Compact Mobile Header
  if (isCompactMobile) {
    return (
      <div className="relative w-full p-6 text-white overflow-hidden bg-gradient-to-br from-[#002B4C] via-[#004D5A] to-[#00A896]">
        <ParticleField />
        <div className="relative z-10 flex items-center justify-between">
          <Logo white size="sm" showTagline />
          <button
            type="button"
            onClick={onToggleMode}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white text-[#002B4C] hover:bg-slate-50 active:scale-95 shadow-md transition-all"
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
        <div className="relative z-10 mt-4 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
            One Conversation. Complete Healthcare Coordination.
          </p>
        </div>
      </div>
    );
  }

  // Full Desktop Panel
  return (
    <div
      ref={panelRef}
      onMouseMove={handleMouseMove}
      className="relative w-full h-full flex flex-col justify-between p-8 xl:p-10 text-white overflow-hidden select-none bg-gradient-to-br from-[#002B4C] via-[#004D5A] to-[#00A896]"
    >
      {/* Dynamic ambient particles */}
      <ParticleField />

      {/* Cursor spotlight */}
      <motion.div
        className="pointer-events-none absolute w-[360px] h-[360px] rounded-full blur-3xl opacity-35 bg-radial from-white/30 via-cyan-300/15 to-transparent -translate-x-1/2 -translate-y-1/2"
        style={{
          left: springX,
          top: springY,
        }}
      />

      {/* Decorative ambient glowing orbs */}
      <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-16 -right-16 w-72 h-72 rounded-full bg-[#62D2C3]/20 blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between">
        <Logo white size="md" showTagline />
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-white shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          <span>CareSync 2.0</span>
        </div>
      </div>

      {/* Center Hero Content with 3D Tilt */}
      <motion.div
        style={{ rotateX, rotateY, transformPerspective: 1000 }}
        className="relative z-10 my-4 space-y-4"
      >
        <div className="space-y-2">
          <div className="inline-block px-3 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
            Intelligent Clinic Coordination
          </div>
          <h1 className="text-2xl xl:text-3xl font-black font-heading leading-tight tracking-tight text-white drop-shadow-sm">
            One Conversation. Complete Healthcare Coordination.
          </h1>
          <p className="text-teal-50/90 text-xs sm:text-sm font-normal leading-relaxed max-w-md">
            Say goodbye to crowded hospital waiting rooms. CareSync AI harmonizes appointments, specialists, and live clinic queues across Sri Lanka.
          </p>
        </div>

        {/* 3 Frosted Glass Benefit Cards */}
        <div className="grid gap-2.5 pt-1">
          {benefits.map((b, idx) => {
            const Icon = b.icon;
            return (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.07, duration: 0.3 }}
                className="group flex items-start gap-3 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm hover:bg-white/15 transition-all duration-300"
              >
                <div className="p-1.5 rounded-xl bg-white/15 border border-white/20 text-cyan-200 shrink-0 group-hover:scale-105 transition-all duration-300">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-white tracking-wide">{b.title}</h4>
                  <p className="text-[11px] text-teal-50/80 leading-snug">{b.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Bottom Mode Switcher Pill */}
      <div className="relative z-10 pt-3 border-t border-white/15 flex items-center justify-between gap-3 text-xs">
        <div className="text-teal-100 font-medium text-[11px]">
          {mode === 'login' ? "Don't have a patient account yet?" : 'Already registered with CareSync?'}
        </div>
        <button
          type="button"
          onClick={onToggleMode}
          className="px-4 py-2 rounded-xl font-bold bg-white text-[#002B4C] hover:bg-slate-50 hover:text-[#00A896] active:scale-95 shadow-md shadow-black/10 transition-all duration-200 text-xs shrink-0"
        >
          {mode === 'login' ? 'Create Free Account' : 'Sign In Instead'}
        </button>
      </div>
    </div>
  );
};
