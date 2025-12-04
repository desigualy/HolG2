// app/AI/page.tsx
// 'use server';  // removed to avoid Next.js 'use server' module restrictions

import { Metadata } from 'next';
import AIHero from '@/components/ai/AIHero';
import AgentShowcase from '@/components/ai/AgentShowcase';
import HowItWorks from '@/components/ai/HowItWorks';
import VoiceExperience from '@/components/ai/VoiceExperience';
import BenefitsSection from '@/components/ai/BenefitsSection';
import Testimonials from '@/components/ai/Testimonials';
import CTA from '@/components/ai/CTA';
import { fetchFeaturedAgents } from '@/services/ai/aiService';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import AISkeleton from '@/components/ai/skeletons/AISkeleton';

export const metadata: Metadata = {
  title: 'Your AI Travel Companions | HolidayGo2',
  description:
    'Meet the intelligent agents that make travel planning accessible, intuitive, and joyful',
};

export default async function AIPage() {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // If not logged in, redirect to login with return path
  if (!session) {
    redirect(`/login?returnUrl=${encodeURIComponent('/AI')}`);
  }

  const featuredAgents = await fetchFeaturedAgents();

  return (
    <div className="bg-gradient-to-b from-emerald-50 to-white">
      <Suspense fallback={<AISkeleton />}>
        <AIHero />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <AgentShowcase agents={featuredAgents} />

          <div className="my-24">
            <HowItWorks />
          </div>

          <div className="my-24">
            <VoiceExperience />
          </div>

          <div className="my-24">
            <BenefitsSection />
          </div>

          <div className="my-24">
            <Testimonials />
          </div>

          <div className="my-24">
            <CTA />
          </div>
        </div>
      </Suspense>
    </div>
  );
}
