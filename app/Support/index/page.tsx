// @ts-nocheck
"use client";
// app/Support/index/page.tsx

import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type ComponentType,
  type CSSProperties,
} from "react";
import { useRouter } from "next/navigation";
import {
  FiHelpCircle,
  FiMail,
  FiMessageSquare,
  FiClock,
  FiBookOpen,
  FiUser,
} from "react-icons/fi";

import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";
import { HealMonitor } from "@/components/He@l/HealMonitor";
import CaptainFailSafe from "@/components/agents/CaptainFailSafe";
import MissTrivFallback from "@/components/agents/MissTriv";
import CartElleOverlay from "@/components/Mapseer/CartElleOverlay";
import { CMatrix } from "@/components/Oracle/CMatrix";

import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";
import { useMissTriv } from "@/hooks/agents/useMissTriv";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";

// Loosen types for agents to avoid TS complaining about custom props
const CaptainFailSafeAny = CaptainFailSafe as ComponentType<any>;
const MissTrivFallbackAny = MissTrivFallback as ComponentType<any>;
// Loosen CMatrix and CartElleOverlay typing to avoid react-three-fiber prop constraints
const CMatrixAny = CMatrix as ComponentType<any>;
const CartElleOverlayAny = CartElleOverlay as ComponentType<any>;

// -----------------------------------------------------------------------------
// Local helpers
// -----------------------------------------------------------------------------

async function neurodiverseTime(ms: number): Promise<void> {
  if (!Number.isFinite(ms) || ms < 0) return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function localTruncate(text: string, max: number): string {
  const safe = text ?? "";
  if (safe.length <= max) return safe;
  return `${safe.slice(0, max - 1)}…`;
}

// -----------------------------------------------------------------------------
// Local UI primitives (replacing "@/components/ui" + card)
// -----------------------------------------------------------------------------

type GentleTitleProps = {
  level?: "h1" | "h2" | "h3";
  children: ReactNode;
};

function GentleTitle({ level = "h2", children }: GentleTitleProps) {
  const className =
    level === "h1"
      ? "text-3xl md:text-4xl font-semibold text-resonance-900"
      : level === "h2"
      ? "text-2xl md:text-3xl font-semibold text-resonance-900"
      : "text-xl md:text-2xl font-semibold text-resonance-900";

  const Tag = level as keyof JSX.IntrinsicElements;

  return <Tag className={className}>{children}</Tag>;
}

type CalmSectionProps = {
  intensity?: number;
  children: ReactNode;
};

function CalmSection({ intensity = 0.5, children }: CalmSectionProps) {
  const clamped = Math.min(Math.max(intensity ?? 0, 0), 1);
  const bgOpacity = 0.05 + clamped * 0.1;

  return (
    <section
      className="min-h-screen w-full"
      style={{
        backgroundColor: `rgba(227, 243, 255, ${bgOpacity})`,
      }}
    >
      {children}
    </section>
  );
}

type ResonanceIndicatorProps = {
  value: number;
};

function ResonanceIndicator({ value }: ResonanceIndicatorProps) {
  const clamped = Math.min(Math.max(value ?? 0, 0), 1);
  const percent = Math.round(clamped * 100);

  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 rounded-full bg-calm-200 overflow-hidden">
        <div
          className="h-full bg-resonance-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-xs text-resonance-700">
        Stability {percent}%
      </span>
    </div>
  );
}

type EmotionalCardProps = {
  emotion: string;
  intensity: number;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
};

function EmotionalCard({
  emotion,
  intensity,
  className,
  children,
  onClick,
}: EmotionalCardProps) {
  const clamped = Math.min(Math.max(intensity ?? 0.5, 0), 1);

  let baseColor = "bg-white";
  if (emotion === "calm") baseColor = "bg-calm-50";
  else if (emotion === "supportive") baseColor = "bg-compassion-50";
  else if (emotion === "reassuring") baseColor = "bg-resonance-50";

  return (
    <div
      onClick={onClick}
      className={[
        baseColor,
        "border border-calm-200 rounded-xl shadow-sm p-4 transition-transform duration-150",
        clamped > 0.7 ? "scale-[1.01]" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

// -----------------------------------------------------------------------------
// Support channel types
// -----------------------------------------------------------------------------

type SupportChannel = {
  id: string;
  title: string;
  description: string;
  icon: JSX.Element;
  action: () => void;
  emotionalTone: "calm" | "supportive" | "reassuring";
  availability: "24/7" | "Business Hours" | "Scheduled";
  responseTime: string;
};

// -----------------------------------------------------------------------------
// Page component
// -----------------------------------------------------------------------------

export default function SupportIndexPage() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Emotional and cognitive state
  const resonance = useEmotionalResonance() as any;
  const updateResonance =
    (resonance && resonance.updateResonance) || (() => {});
  const { cognitiveLoad } = useCognitiveLoad();

  // Soulprint continuity
  const { soulprint } = useSoulprintContinuity();
  void soulprint;

  // Miss Triv integration
  const { getQuickAnswers } = useMissTriv();

  // Support state
  const [quickAnswers, setQuickAnswers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Accessibility styles – ensure correct type for style prop
  const dyslexiaStyles: CSSProperties | undefined =
    (applyDyslexiaStyles(resonance?.accessibilityPreferences) as
      | CSSProperties
      | undefined) || undefined;

  // Load quick answers from Miss Triv
  useEffect(() => {
    const fetchQuickAnswers = async () => {
      setIsLoading(true);
      setError(null);

      try {
        await neurodiverseTime(400);
        const answers = await getQuickAnswers();
        setQuickAnswers(answers);
      } catch (err) {
        setError("Gentle support couldn't be reached. Please try again.");
        updateResonance({
          entropy: Math.min((resonance?.entropy ?? 0) + 0.1, 0.7),
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuickAnswers();
  }, [getQuickAnswers, updateResonance, resonance?.entropy]);

  // Support channels configuration
  const supportChannels: SupportChannel[] = [
    {
      id: "faqs",
      title: "Gentle Answers",
      description: "Calm solutions to common journey questions",
      icon: <FiBookOpen className="text-2xl" />,
      action: () => router.push("/support/faqs"),
      emotionalTone: "calm",
      availability: "24/7",
      responseTime: "Immediate",
    },
    {
      id: "email",
      title: "Email Support",
      description: "Thoughtful responses within 24 hours",
      icon: <FiMail className="text-2xl" />,
      action: () => router.push("/contact"),
      emotionalTone: "supportive",
      availability: "24/7",
      responseTime: "24 hours",
    },
    {
      id: "tickets",
      title: "Support Tickets",
      description: "Track your ongoing gentle support requests",
      icon: <FiMessageSquare className="text-2xl" />,
      action: () => router.push("/support/tickets"),
      emotionalTone: "reassuring",
      availability: "24/7",
      responseTime: "12-24 hours",
    },
    {
      id: "history",
      title: "Past Support",
      description: "Review your previous support interactions",
      icon: <FiClock className="text-2xl" />,
      action: () => router.push("/support/tickets"),
      emotionalTone: "calm",
      availability: "24/7",
      responseTime: "Immediate",
    },
    {
      id: "chat",
      title: "Live Chat",
      description: "Real-time gentle assistance (when available)",
      icon: <FiHelpCircle className="text-2xl" />,
      action: () =>
        setError("Live chat is resting. Try email for 24/7 support."),
      emotionalTone: "supportive",
      availability: "Business Hours",
      responseTime: "Minutes",
    },
    {
      id: "callback",
      title: "Voice Support",
      description: "Schedule a gentle phone conversation",
      icon: <FiUser className="text-2xl" />,
      action: () =>
        setError("Schedule phone support via your profile settings."),
      emotionalTone: "reassuring",
      availability: "Scheduled",
      responseTime: "Scheduled",
    },
  ];

  const handleQuickAnswerSelect = (answer: string) => {
    router.push(`/support/faqs?search=${encodeURIComponent(answer)}`);
  };

  // Entropy safety net
  if ((resonance?.entropy ?? 0) > 0.8) {
    return (
      <CaptainFailSafeAny error="Support navigation complexity threshold exceeded">
        <MissTrivFallbackAny
          context="support-index"
          resonance={resonance}
          options={[
            {
              label: "Email support",
              action: () => router.push("/contact"),
            },
            {
              label: "Simplified help",
              action: () => updateResonance({ detailLevel: "low" }),
            },
          ]}
        />
      </CaptainFailSafeAny>
    );
  }

  return (
    <CalmSection intensity={resonance?.intensity ?? 0.5}>
      {/* Oracle's Resonance Stabilization */}
      <CMatrixAny />

      {/* Emotional Overlay */}
      <CartElleOverlayAny
        visible={true}
        resonance={resonance}
        intensity={resonance?.intensity ?? 0.5}
      />

      {/* Health Monitor */}
      <HealMonitor />

      <div className="max-w-6xl mx-auto p-4" style={dyslexiaStyles}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <GentleTitle level="h1">Gentle Support</GentleTitle>
            <p className="text-resonance-600 mt-1">
              Calm assistance for your journey needs
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ResonanceIndicator value={resonance?.stability ?? 0} />
          </div>
        </div>

        {/* Search Help */}
        <div className="relative mb-10">
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="How can we gently help you today?"
              className="w-full p-4 pl-12 text-lg border border-calm-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all"
              aria-label="Search for help"
            />
            <FiHelpCircle className="absolute left-4 top-1/2 transform -translate-y-1/2 text-resonance-500 text-xl" />
          </div>

          {/* Quick Answers */}
          {searchQuery && quickAnswers.length > 0 && (
            <div className="absolute z-10 w-full bg-white border border-calm-300 rounded-lg shadow-gentle mt-1">
              {quickAnswers
                .filter((answer) =>
                  answer.toLowerCase().includes(searchQuery.toLowerCase()),
                )
                .slice(0, 3)
                .map((answer, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickAnswerSelect(answer)}
                    className="w-full text-left p-3 hover:bg-calm-100 transition-colors border-b border-calm-200 last:border-0 flex items-start"
                  >
                    <FiHelpCircle className="text-resonance-500 mr-3 mt-1 flex-shrink-0" />
                    <span>{answer}</span>
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Support Channels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {supportChannels.map((channel) => (
            <EmotionalCard
              key={channel.id}
              emotion={channel.emotionalTone}
              intensity={resonance?.intensity ?? 0.5}
              className="hover:shadow-gentle transition-all cursor-pointer h-full"
              onClick={channel.action}
            >
              <div className="space-y-4 h-full flex flex-col">
                <div className="flex items-start">
                  <div
                    className={`p-3 rounded-lg mr-4 ${
                      channel.emotionalTone === "calm"
                        ? "bg-calm-100 text-calm-700"
                        : channel.emotionalTone === "supportive"
                        ? "bg-compassion-100 text-compassion-700"
                        : "bg-resonance-100 text-resonance-700"
                    }`}
                  >
                    {channel.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-gentle text-resonance-800">
                      {channel.title}
                    </h3>
                    <p className="text-resonance-600">{channel.description}</p>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-calm-200">
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="bg-calm-100 text-resonance-700 px-3 py-1 rounded-full">
                      {channel.availability}
                    </span>
                    <span className="bg-calm-100 text-resonance-700 px-3 py-1 rounded-full">
                      Response: {channel.responseTime}
                    </span>
                  </div>
                </div>
              </div>
            </EmotionalCard>
          ))}
        </div>

        {/* Additional Support Options */}
        <div className="mb-12">
          <h2 className="text-2xl font-gentle text-resonance-800 mb-6">
            More Ways We Can Help
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-calm-50 p-5 rounded-xl border border-calm-200">
              <h3 className="text-lg font-gentle text-resonance-800 mb-2">
                Journey Assistance
              </h3>
              <p className="text-resonance-600 mb-4">
                Help with active trips, changes, or unexpected situations
              </p>
              <button
                onClick={() =>
                  router.push("/support/new-tickets?type=journey")
                }
                className="px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
              >
                Get Journey Help
              </button>
            </div>

            <div className="bg-compassion-50 p-5 rounded-xl border border-compassion-200">
              <h3 className="text-lg font-gentle text-resonance-800 mb-2">
                Accessibility Support
              </h3>
              <p className="text-resonance-600 mb-4">
                Specialized assistance for neurodiverse travelers
              </p>
              <button
                onClick={() => router.push("/accessibility")}
                className="px-4 py-2 bg-compassion-500 text-white rounded-lg hover:bg-compassion-600 transition-colors"
              >
                Accessibility Center
              </button>
            </div>

            <div className="bg-resonance-50 p-5 rounded-xl border border-resonance-200">
              <h3 className="text-lg font-gentle text-resonance-800 mb-2">
                Emotional First Aid
              </h3>
              <p className="text-resonance-600 mb-4">
                Support for travel anxiety or overwhelming situations
              </p>
              <button
                onClick={() => {
                  updateResonance({ intensity: 0.4 });
                  router.push("/support/new-tickets?type=emotional");
                }}
                className="px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
              >
                Calm Assistance
              </button>
            </div>
          </div>
        </div>

        {/* Emergency Notice */}
        <div className="bg-calm-50 border border-calm-300 rounded-xl p-5 mb-12">
          <div className="flex items-start">
            <div className="bg-compassion-100 text-compassion-700 p-3 rounded-lg mr-4">
              <FiHelpCircle className="text-xl" />
            </div>
            <div>
              <h3 className="text-xl font-gentle text-resonance-800 mb-2">
                Urgent Journey Assistance
              </h3>
              <p className="text-resonance-600 mb-3">
                If you&apos;re currently traveling and need immediate help with
                safety, accommodation, or transportation issues.
              </p>
              <button
                onClick={() => {
                  router.push("/contact?urgent=true");
                  updateResonance({ intensity: 0.5 });
                }}
                className="px-4 py-2 bg-compassion-500 text-white rounded-lg hover:bg-compassion-600 transition-colors"
              >
                Get Urgent Help
              </button>
            </div>
          </div>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex justify-center py-6">
            <div className="text-center">
              <DogsBodLoader />
              <p className="mt-4 text-resonance-600">
                Preparing gentle support options...
              </p>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="bg-compassion-100 p-4 rounded-lg mb-8">
            <p className="text-compassion-700">{error}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              <button
                onClick={() => setError(null)}
                className="px-4 py-2 bg-calm-200 text-resonance-700 rounded-lg hover:bg-calm-300 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => router.push("/contact")}
                className="px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
              >
                Contact Support
              </button>
            </div>
          </div>
        )}

        {/* (Optional) Transcript / debug text – left out because voice is disabled */}
        {/* If you later re-wire voice, you can reintroduce a small block that uses localTruncate() */}
      </div>
    </CalmSection>
  );
}
