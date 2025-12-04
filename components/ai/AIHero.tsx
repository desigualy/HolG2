// components/ai/AIHero.tsx
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlayIcon } from 'lucide-react';
import AnimatedHeading from '@/components/ui/AnimatedHeading';
import CognitiveLoadReducer from '@/components/accessibility/CognitiveLoadReducer';

export default function AIHero() {
  return (
    <div className="relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 flex flex-col md:flex-row items-center">
        <div className="md:w-1/2 z-10">
          <div className="mb-6">
            <span className="inline-block bg-emerald-100 text-emerald-800 px-4 py-1 rounded-full text-sm font-medium">
              Voice-First Travel Intelligence
            </span>
          </div>

          <AnimatedHeading 
            text="Meet your digital travel companions"
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6"
          />

          <p className="text-xl text-gray-600 mb-8 max-w-2xl">
            HolidayGo2&apos;s AI agents understand you beyond words. Designed with neurodiversity in mind, 
            they adapt to your rhythm, reduce cognitive load, and make travel planning accessible to all.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <Link href="/register">
              <Button size="lg" className="text-lg">
                Start Your Journey
              </Button>
            </Link>

            <Button variant="outline" size="lg" className="text-lg">
              <PlayIcon className="mr-2 h-5 w-5" />
              See How It Works
            </Button>
          </div>

          <CognitiveLoadReducer className="max-w-md" />
        </div>

        <div className="md:w-1/2 relative mt-12 md:mt-0">
          <div className="relative">
            <div className="absolute -top-12 -left-12 w-72 h-72 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute top-0 -right-12 w-72 h-72 bg-amber-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-12 left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

            <div className="relative bg-gray-200 border-2 border-dashed rounded-xl w-full h-96 md:h-[500px]" />
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent z-10"></div>
    </div>
  );
}
