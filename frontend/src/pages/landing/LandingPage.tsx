import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AsiriHero } from '@/components/landing/AsiriHero';
import { AsiriQuilSection } from '@/components/landing/AsiriQuilSection';
import { AsiriQualityData } from '@/components/landing/AsiriQualityData';
import { AsiriOnlineServices } from '@/components/landing/AsiriOnlineServices';
import { MultiAgentSection } from '@/components/landing/MultiAgentSection';
import { BeforeAfterSection } from '@/components/landing/BeforeAfterSection';
import { RoleCardsSection } from '@/components/landing/RoleCardsSection';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col font-niramit">
      {/* 1. Authentic Asiri Health Header */}
      <Navbar />

      <main className="flex-1">
        {/* 2. Authentic Asiri Hero Slider (Exact 1:1 match of user's Image 2 screenshot) */}
        <AsiriHero />

        {/* 3. Authentic Asiri Network Card + 12 Center Cards (Exact 1:1 match of user's Image 3 screenshot) */}
        <AsiriQuilSection />

        {/* 4. Asiri Quality Data Section */}
        <AsiriQualityData />

        {/* 5. Asiri Online Services */}
        <AsiriOnlineServices />

        {/* 6. Multi-Agent Autonomous Coordination Architecture */}
        <MultiAgentSection />

        {/* 7. Before vs After Comparison */}
        <BeforeAfterSection />

        {/* 8. 4 Dedicated Stakeholder Portals */}
        <RoleCardsSection />
      </main>

      {/* 9. Official Footer */}
      <Footer />
    </div>
  );
};
