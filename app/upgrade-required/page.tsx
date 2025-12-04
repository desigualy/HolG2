// app/upgrade-required/page.tsx
"use client";

import { useEffect, useState } from "react";
import GentleTitle from "@/components/ui/GentleTitle";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import VoiceStatus from "@/components/voice/VoiceStatus";
import { HealMonitor } from "@/components/He@l/HealMonitor";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";
import useVoiceNav from "@/hooks/accessibility/useVoiceNav";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";
import ChAtContext from "@/context/ChAtContext";
import MissTrivComponent from "@/components/agents/MissTriv";
import CaptainFailSafeComponent from "@/components/agents/CaptainFailSafe";
import Link from "next/link";

const MissTriv = MissTrivComponent as any;
const CaptainFailSafe = CaptainFailSafeComponent as any;

const BROWSER_OPTIONS = [
  {
    id: "chrome",
    name: "Google Chrome",
    description: "Recommended for best voice experience",
    version: "v102+",
    icon: "🟢",
    link: "https://www.google.com/chrome/",
  },
  {
    id: "firefox",
    name: "Mozilla Firefox",
    description: "Excellent privacy and accessibility",
    version: "v100+",
    icon: "🦊",
    link: "https://www.mozilla.org/firefox/",
  },
  {
    id: "edge",
    name: "Microsoft Edge",
    description: "Good performance and integration",
    version: "v103+",
    icon: "🔷",
    link: "https://www.microsoft.com/edge",
  },
  {
    id: "safari",
    name: "Apple Safari",
    description: "For Apple device users",
    version: "v15.4+",
    icon: "🍎",
    link: "https://www.apple.com/safari/",
  },
];

// Local neurodiverse time helper to replace broken import
function neurodiverseTime(mode: "full" | "past" | "next"): string {
  const now = new Date();

  if (mode === "full") {
    return now.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  if (mode === "past") {
    const past = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    return past.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const future = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return future.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Local soulprint generator (runtime value, not type)
const generateSoulprintId = (): string =>
  "SP-" +
  Math.random()
    .toString(36)
    .slice(2, 10)
    .toUpperCase();

const UpgradeRequiredPage = () => {
  // Soulprint for display
  const [soulprint] = useState<string>(generateSoulprintId());

  // Voice nav (cast to any for extra helpers)
  const voiceNav = useVoiceNav() as any;

  // Emotional & cognitive hooks
  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional.resonanceLevel ?? 0;
  const updateResonance =
    (emotional.updateResonance as (value: any) => void) || (() => {});

  const cognitive = useCognitiveLoad() as any;
  const reduceLoad =
    (cognitive.reduceLoad as (value: number) => void) || (() => {});

  // Ch@ context (guarded)
  const chAtContext: any =
    (ChAtContext as any).useVoiceContext?.() || ({} as any);
  const sendToChAt: (msg: string) => void =
    chAtContext.sendToChAt || (() => {});

  useEffect(() => {
    // Register voice navigation sections if available
    voiceNav?.registerSections?.(["update", "browsers", "help", "voice"]);

    // Apply dyslexia-friendly styles
    const cleanup = applyDyslexiaStyles(true);

    // Set initial resonance
    updateResonance("supportive");

    // Reduce cognitive load for transition experience
    reduceLoad(0.3);

    // Initialize Ch@ guidance
    sendToChAt("Detected upgrade requirement. Guiding through transition.");

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVoiceAssist = () => {
    sendToChAt("Continuing in voice-only mode. What would you like to do?");
  };

  return (
    <CalmSection title="Continue Your Journey">
      <div className="max-w-4xl mx-auto pb-20 min-h-screen flex flex-col">
        <HealMonitor />
        <DogsBodLoader />
        <CaptainFailSafe active={true} mode="downgrade" />

        <div className="flex-1 flex flex-col justify-center py-12">
          <div className="text-center mb-12">
            <div className="inline-block bg-amber-100 text-amber-800 px-6 py-3 rounded-full mb-8 animate-pulse">
              Important System Update Required
            </div>

            <GentleTitle level={1} className="mb-6">
              Continue Your Journey
            </GentleTitle>

            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <ResonanceIndicator />
              <VoiceStatus />
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                Soulprint: {soulprint}
              </span>
            </div>

            <p className="max-w-2xl mx-auto mb-8 text-lg">
              HolidayGo2 now requires updated features to ensure your emotional
              safety and journey continuity. This isn&apos;t an error – just a
              gentle nudge toward better resonance.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-2xl mx-auto mb-10">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Why we need this change</h3>
                  <p>
                    New resonance stabilization protocols require modern browser
                    features. This ensures we can protect your emotional journey
                    with Oracle-level security.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Browser Options */}
          <div className="mb-12">
            <EmotionalCard title="Recommended Browsers">
              <div className="flex items-center justify-between mb-6">
                <GentleTitle level={2}>Recommended Browsers</GentleTitle>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full">
                  Free &amp; Secure
                </span>
              </div>

              <p className="mb-4 text-sm text-gray-700">
                Choose a modern browser to unlock the full HolidayGo2 resonance
                stack.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {BROWSER_OPTIONS.map((browser) => (
                  <a
                    key={browser.id}
                    href={browser.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                  >
                    <div className="border rounded-xl p-5 transition-all group-hover:shadow-lg group-hover:border-blue-300">
                      <div className="flex items-start gap-4">
                        <span className="text-2xl">{browser.icon}</span>
                        <div>
                          <h3 className="font-semibold text-lg mb-1 group-hover:text-blue-700 transition-colors">
                            {browser.name}
                          </h3>
                          <p className="text-gray-600 mb-2">
                            {browser.description}
                          </p>
                          <div className="flex items-center text-sm">
                            <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                            <span>Minimum version: {browser.version}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>

              <div className="mt-8 text-center">
                <p className="mb-4">
                  After updating, your soulprint will automatically restore your
                  journey.
                </p>
                <button
                  onClick={() => sendToChAt("Explain browser update process")}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  How to update your browser
                </button>
              </div>
            </EmotionalCard>
          </div>

          {/* Voice Continuation */}
          <div className="mb-12">
            <EmotionalCard title="Continue by Voice">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0 bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center text-2xl">
                  🎤
                </div>

                <div className="flex-1">
                  <GentleTitle level={2} className="mb-3">
                    Continue by Voice
                  </GentleTitle>
                  <p className="mb-4">
                    If you can&apos;t update right now, you can still continue
                    your journey through our voice interface. Ch@ will guide you
                    through the essentials.
                  </p>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                    <p className="text-sm mb-3">
                      <span className="font-medium">Note:</span> Voice mode has
                      limited features but maintains emotional safeguarding and
                      core journey functions.
                    </p>
                    <div className="flex items-center text-sm">
                      <span className="inline-block w-3 h-3 rounded-full bg-amber-500 mr-2"></span>
                      <span>
                        Oracle stabilization active | Soulprint continuity
                        enabled
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleVoiceAssist}
                    className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                      />
                    </svg>
                    Continue with Voice Assistant
                  </button>
                </div>
              </div>
            </EmotionalCard>
          </div>

          {/* Support Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <EmotionalCard title="Need Help Updating?">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center text-2xl">
                  ❓
                </div>
                <div>
                  <GentleTitle level={2} className="mb-3">
                    Need Help Updating?
                  </GentleTitle>
                  <p className="mb-4">
                    Miss Triv can guide you through the update process
                    step-by-step.
                  </p>
                  <Link
                    href="/support"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
                  >
                    Get Update Assistance
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14 5l7 7m0 0-7 7m7-7H3"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            </EmotionalCard>

            <EmotionalCard title="Journey Continuity">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center text-2xl">
                  🔄
                </div>
                <div>
                  <GentleTitle level={2} className="mb-3">
                    Journey Continuity
                  </GentleTitle>
                  <p className="mb-4">
                    Your soulprint will preserve your current trip plans and
                    emotional resonance state.
                  </p>
                  <div className="text-sm flex items-center">
                    <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                    <span>
                      Restoration point saved: {neurodiverseTime("full")}
                    </span>
                  </div>
                </div>
              </div>
            </EmotionalCard>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-10 border-t border-gray-200">
          <div className="text-center">
            <MissTriv message="Say 'browser options' or 'voice mode' to navigate" />

            <p className="text-gray-600 mt-6">
              HolidayGo2 Resonance System v2.8 | Requires WebAudio API,
              WebSpeech API, and CSS Variables
            </p>
            <p className="text-gray-600">
              Pantheon Ecosystem Trust Seal: {neurodiverseTime("past")} –{" "}
              {neurodiverseTime("next")}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-6">
              <Link
                href="/privacy"
                className="text-blue-600 hover:text-blue-800"
              >
                Privacy Resonance
              </Link>
              <Link
                href="/terms"
                className="text-blue-600 hover:text-blue-800"
              >
                Terms of Service
              </Link>
              <Link
                href="/support"
                className="text-blue-600 hover:text-blue-800"
              >
                Support Center
              </Link>
              <Link
                href="/accessibility"
                className="text-blue-600 hover:text-blue-800"
              >
                Accessibility
              </Link>
            </div>
          </div>
        </div>
      </div>
    </CalmSection>
  );
};

export default UpgradeRequiredPage;
