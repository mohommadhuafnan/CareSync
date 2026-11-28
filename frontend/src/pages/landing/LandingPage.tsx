import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSlider } from '@/components/landing/HeroSlider';
import { DoctorSearchBar } from '@/components/landing/DoctorSearchBar';
import { CentresOfExcellence } from '@/components/landing/CentresOfExcellence';
import { FeaturesGrid } from '@/components/landing/FeaturesGrid';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { MultiAgentSection } from '@/components/landing/MultiAgentSection';
import { AsiriNetworkSection } from '@/components/landing/AsiriNetworkSection';
import { QualityDataSection } from '@/components/landing/QualityDataSection';
import { BeforeAfterSection } from '@/components/landing/BeforeAfterSection';
import { RoleCardsSection } from '@/components/landing/RoleCardsSection';
import { ArrowRight, Bot, ShieldCheck, HeartPulse } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-primary-soft selection:text-primary-deep">
      {/* 1. Official Asiri + CareSync Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* 2. Hero Slider with Authentic Asiri Clinical Photography */}
        <HeroSlider />

        {/* 3. Floating Doctor Appointment & Live Queue Reservation Bar */}
        <DoctorSearchBar />

        {/* 4. Stats Strip Overlapping Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 mt-12 mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Shorter Hospital Waits', value: '60%', sub: 'Targeted PS-05 Reduction' },
              { label: 'AI Health Assistant', value: '24/7', sub: 'Instant Triage & Coordination' },
              { label: 'Autonomous Agents', value: '7 Agents', sub: 'Sub-100ms Orchestration' },
              { label: 'Synchronized Portals', value: '4 Portals', sub: 'Patients, Doctors & Staff' },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-3xl shadow-card border border-orange-100 flex flex-col items-center justify-center text-center hover:scale-[1.02] transition-transform"
              >
                <span className="text-3xl sm:text-4xl font-black font-heading text-primary-deep">
                  {stat.value}
                </span>
                <span className="text-xs font-bold text-ink mt-1.5">{stat.label}</span>
                <span className="text-[11px] text-muted">{stat.sub}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Asiri Centres of Excellence */}
        <CentresOfExcellence />

        {/* 6. Comprehensive Features Grid (8 Cards) */}
        <FeaturesGrid />

        {/* 7. How It Works (4-Step Horizontal Timeline) */}
        <HowItWorks />

        {/* 8. CareSync Multi-Agent Orchestration Visualizer */}
        <MultiAgentSection />

        {/* 9. Asiri Health Nationwide Hospital Network Showcase */}
        <AsiriNetworkSection />

        {/* 10. Quality & Clinical Safety Data */}
        <QualityDataSection />

        {/* 11. Before vs After Comparison */}
        <BeforeAfterSection />

        {/* 12. Four Stakeholder Portals */}
        <RoleCardsSection />

        {/* 13. Final Call-to-Action Banner */}
        <section className="py-20 px-4 sm:px-8 bg-gradient-to-r from-orange-600 via-primary to-amber-500 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.2)_1px,transparent_1px)] [background-size:20px_20px] opacity-25" />

          <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold border border-white/30">
              <HeartPulse className="w-4 h-4 text-amber-200" />
              <span>One Conversation. Complete Healthcare Coordination.</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold font-heading tracking-tight leading-tight">
              Ready to Experience Zero Waiting Room Anxiety?
            </h2>

            <p className="text-orange-100 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Book your next consultation across Asiri Central, Asiri Surgical, Asiri Medical, Kandy, Galle, or Matara with instant digital tokens and guaranteed wait-time alerts.
            </p>

            <div className="pt-4 flex flex-wrap justify-center items-center gap-4">
              <Link
                to="/register"
                className="px-8 py-4 rounded-xl font-bold bg-white text-primary-deep text-sm shadow-xl shadow-black/10 hover:bg-orange-50 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <span>Get Started (Register)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/patient/assistant"
                className="px-8 py-4 rounded-xl font-bold bg-white/15 text-white border border-white/30 hover:bg-white/25 backdrop-blur-sm text-sm transition-all flex items-center gap-2"
              >
                <Bot className="w-4 h-4" />
                <span>Try AI Assistant Demo</span>
              </Link>
            </div>

            <div className="pt-4 text-xs text-orange-200 flex items-center justify-center gap-4">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Team ZENO</span>
              </span>
              <span>•</span>
              <span>Problem Statement PS-05</span>
              <span>•</span>
              <span>Asiri Health Sri Lanka</span>
            </div>
          </div>
        </section>
      </main>

      {/* 14. Official Footer */}
      <Footer />
    </div>
  );
};
