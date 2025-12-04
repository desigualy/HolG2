"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import GentleTitle from "@/components/ui/GentleTitle";
import EmotionalCard from "@/components/ui/EmotionalCard";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import VoiceStatus from "@/components/voice/VoiceStatus";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// any-wrapped UI components to dodge over-strict prop types
const CalmSectionAny: any = CalmSection;
const EmotionalCardAny: any = EmotionalCard;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const GentleTitleAny: any = GentleTitle;

const Error404Page = () => {
  const router = useRouter();
  const { resonanceLevel } = useEmotionalResonance();
  const { reduceLoad } = useCognitiveLoad();

  useEffect(() => {
    // Drop cognitive load a notch when we hit a 404
    reduceLoad();
  }, [reduceLoad]);

  return (
    <CalmSectionAny>
      <div className="min-h-screen flex flex-col">
        <div className="container mx-auto px-4 py-12 flex-1 flex flex-col items-center justify-center">
          <ResonanceIndicatorAny level={resonanceLevel} />

          <div className="max-w-2xl w-full space-y-8">
            <GentleTitleAny className="text-center">
              Journey Interrupted
            </GentleTitleAny>

            <EmotionalCardAny>
              <div className="p-8 space-y-6">
                <div className="text-center">
                  <p className="text-lg mb-4">
                    We couldn&apos;t find the page you were looking for.
                  </p>
                  <p className="mb-6">
                    Not to worry – let&apos;s get you back on track.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button
                    variant="outline"
                    className="h-auto py-4"
                    aria-label="Go to homepage"
                  >
                    <Link href="/">
                      <span className="block">Home Page</span>
                      <span className="block text-sm opacity-75 mt-1">
                        (Voice: via main controls)
                      </span>
                    </Link>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto py-4"
                    onClick={() => router.back()}
                    aria-label="Go back to previous page"
                  >
                    <span className="block">Go Back</span>
                    <span className="block text-sm opacity-75 mt-1">
                      (Browser back)
                    </span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto py-4"
                    aria-label="Get help"
                  >
                    <Link href="/support">
                      <span className="block">Get Help</span>
                      <span className="block text-sm opacity-75 mt-1">
                        Support options
                      </span>
                    </Link>
                  </Button>
                </div>

                <div className="pt-6 border-t border-soft-divider">
                  <p className="text-center mb-4">
                    Need more assistance? Try these options:
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Link
                      href="/faq"
                      className="text-soft-link hover:text-gentle-focus transition-colors"
                      aria-label="Visit Frequently Asked Questions"
                    >
                      FAQ
                    </Link>
                    <span className="text-soft-divider">•</span>
                    <Link
                      href="/support"
                      className="text-soft-link hover:text-gentle-focus transition-colors"
                      aria-label="Contact support"
                    >
                      Contact Support
                    </Link>
                    <span className="text-soft-divider">•</span>
                    <Link
                      href="/destinations"
                      className="text-soft-link hover:text-gentle-focus transition-colors"
                      aria-label="Explore destinations"
                    >
                      Explore Destinations
                    </Link>
                  </div>
                </div>
              </div>
            </EmotionalCardAny>
          </div>
        </div>

        <VoiceStatus />
      </div>
    </CalmSectionAny>
  );
};

export default Error404Page;
