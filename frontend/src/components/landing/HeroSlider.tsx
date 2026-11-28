import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Bot, Sparkles, ChevronLeft, ChevronRight, HeartPulse, ShieldCheck, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1920&q=80',
    subheading: 'OFFERING THE MOST ADVANCED CLINICAL PROGRAMMES',
    title: 'Care with Compassion.',
    highlight: 'One Conversation Healthcare Coordination.',
    description: 'Autonomous multi-agent intelligence meets Sri Lanka’s premier healthcare network to cut hospital outpatient wait times by over 60%.',
  },
  {
    image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1920&q=80',
    subheading: 'WORLD-CLASS SPECIALISTS & IMMEDIATE ACCESS',
    title: 'Zero Waiting Room Friction.',
    highlight: 'Real-Time Digital Token Tracking.',
    description: 'Book verified specialist slots at Asiri Central, Asiri Surgical, and nationwide branches with guaranteed transparent itemized quotations in LKR.',
  },
  {
    image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1920&q=80',
    subheading: 'CUTTING-EDGE DIAGNOSTICS & AI TRIAGE',
    title: 'Continuous Clinical Vigilance.',
    highlight: '7 Autonomous Medical Agents Working for You.',
    description: 'Instant triage, AI referral summaries, dynamic delay notifications, and seamless doctor consultations tailored to you and your family.',
  },
];

export const HeroSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  return (
    <div className="relative w-full min-h-[640px] lg:min-h-[720px] overflow-hidden bg-slate-900">
      {/* Background Slides with AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${SLIDES[currentSlide].image})` }}
        >
          {/* Authentic Asiri Dark Blue + Asiri Teal & Deep Navy Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-primary-deep/40" />
        </motion.div>
      </AnimatePresence>

      {/* Hero Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 py-24 lg:py-32 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Headline and CTAs */}
        <div className="lg:col-span-7 space-y-6 text-white">
          <motion.div
            key={`badge-${currentSlide}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold text-teal-200 tracking-wider uppercase"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{SLIDES[currentSlide].subheading}</span>
          </motion.div>

          <motion.h1
            key={`title-${currentSlide}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold font-heading tracking-tight leading-[1.14] text-white"
          >
            <span className="text-white block sm:inline drop-shadow-sm">{SLIDES[currentSlide].title}</span>{' '}
            <span className="block mt-1 sm:mt-2 bg-gradient-to-r from-[#62D2C3] via-teal-200 to-white bg-clip-text text-transparent">
              {SLIDES[currentSlide].highlight}
            </span>
          </motion.h1>

          <motion.p
            key={`desc-${currentSlide}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed"
          >
            {SLIDES[currentSlide].description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="pt-3 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/patient/assistant"
              className="px-6 py-4 rounded-xl font-bold bg-primary text-white shadow-lg shadow-teal-600/40 hover:bg-primary-hover hover:scale-105 active:scale-95 transition-all flex items-center gap-2 text-sm"
            >
              <Bot className="w-5 h-5 text-white" />
              <span>Talk to AI Assistant</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>

            <a
              href="#doctor-search"
              className="px-6 py-4 rounded-xl font-bold bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md transition-all flex items-center gap-2 text-sm"
            >
              <Clock className="w-4 h-4 text-amber-300" />
              <span>Find Doctors & Live Queue</span>
            </a>
          </motion.div>

          {/* Social Proof Strip */}
          <div className="pt-6 border-t border-white/15 flex items-center gap-6 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>JCI & ACHS Accredited</span>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Live Queue: 14m Avg Wait</span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-300 font-bold">
              <span>Emergency 1313</span>
            </div>
          </div>
        </div>

        {/* Right Column: Live Simulated CareSync AI Chat Card */}
        <div className="lg:col-span-5">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-teal-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00A896] to-[#002B4C] text-white flex items-center justify-center shadow-md">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold font-heading text-ink">CareSync AI Assistant</h4>
                  <p className="text-[11px] text-muted">Asiri Central Hospital Coordinator</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                7 Agents Active
              </span>
            </div>

            {/* Simulated Live Patient Chat */}
            <div className="space-y-3 text-xs">
              <div className="bg-primary text-white p-3.5 rounded-2xl rounded-tr-none ml-8 shadow-sm">
                <p className="font-medium">
                  "I need a cardiologist at Asiri Central today after 4 PM with minimal waiting."
                </p>
              </div>

              <div className="bg-gradient-to-b from-teal-50/95 to-white border border-teal-200/90 p-4 rounded-2xl rounded-tl-none mr-4 shadow-sm space-y-3">
                {/* Orchestration Telemetry Header */}
                <div className="flex items-center justify-between pb-2.5 border-b border-teal-100/80">
                  <span className="font-bold text-primary-deep text-[11px] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    Multi-Agent Orchestrated (284ms)
                  </span>
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-100/80 px-2 py-0.5 rounded-md">
                    Token #6 Reserved
                  </span>
                </div>

                {/* Unified Doctor & Slot Info */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-ink">Dr. Anura Bandara</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">Verified</span>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-600">Rs. 4,500 LKR</span>
                  </div>
                  <p className="text-[11px] text-slate-600">Senior Consultant Cardiologist • Room 204</p>
                  <div className="flex items-center gap-2 pt-1 text-[11px]">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-medium text-[10px] shadow-2xs">
                      Slot: <strong className="text-ink">04:30 PM</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-800 font-bold text-[10px]">
                      Est. Wait: 14 mins
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/patient/assistant"
              className="w-full py-3 rounded-xl font-bold bg-primary text-white text-xs flex items-center justify-center gap-2 shadow-md shadow-teal-500/25 hover:bg-primary-hover transition-all"
            >
              <span>Try Live Interactive Chat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Carousel Navigation Arrows & Dots */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-primary text-white backdrop-blur-md flex items-center justify-center transition-all"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-primary text-white backdrop-blur-md flex items-center justify-center transition-all"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            className={`h-2.5 rounded-full transition-all ${
              currentSlide === idx ? 'w-8 bg-primary' : 'w-2.5 bg-white/50 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
};


