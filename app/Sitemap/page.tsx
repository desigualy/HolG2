// @ts-nocheck
"use client";
// app/Sitemap/page.tsx

import {
  useState,
  useRef,
  type ReactNode,
  type ComponentType,
  type CSSProperties,
} from "react";
import { useRouter } from "next/navigation";
import {
  FiHome,
  FiSearch,
  FiMap,
  FiUser,
  FiHelpCircle,
  FiInfo,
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
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";

// Loosen types for agents so TS doesn’t complain about custom props/children
const CaptainFailSafeAny = CaptainFailSafe as ComponentType<any>;
const MissTrivFallbackAny = MissTrivFallback as ComponentType<any>;
// Loosen CMatrix and CartElleOverlay typing to avoid react-three-fiber prop constraints
const CMatrixAny = CMatrix as ComponentType<any>;
const CartElleOverlayAny = CartElleOverlay as ComponentType<any>;

// -----------------------------------------------------------------------------
// Local UI primitives (replacing missing "@/components/ui" exports)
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
  else if (emotion === "aware") baseColor = "bg-reflective-50";
  else if (emotion === "trust") baseColor = "bg-resonance-50";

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
// Site structure definition
// -----------------------------------------------------------------------------

const SITE_STRUCTURE = [
  {
    id: "home",
    title: "Home & Discovery",
    icon: <FiHome />,
    pages: [
      {
        path: "/",
        title: "Home Page",
        description: "Start your gentle journey",
      },
      {
        path: "/destinations",
        title: "Destinations",
        description: "Explore gentle places to visit",
      },
      {
        path: "/recommendations",
        title: "Recommendations",
        description: "Journeys curated for your mood",
      },
      {
        path: "/deals",
        title: "Special Offers",
        description: "Calm deals for peaceful travel",
      },
      {
        path: "/travel-tips",
        title: "Travel Tips",
        description: "Gentle guidance for your journey",
      },
    ],
  },
  {
    id: "search",
    title: "Search & Plan",
    icon: <FiSearch />,
    pages: [
      {
        path: "/search",
        title: "Journey Search",
        description: "Find your gentle escape",
      },
      {
        path: "/search/filters",
        title: "Refine Search",
        description: "Adjust your journey preferences",
      },
      {
        path: "/search/nl",
        title: "Natural Language Search",
        description: "Describe your ideal journey",
      },
      {
        path: "/flights",
        title: "Flights",
        description: "Calm air travel options",
      },
      {
        path: "/hotels",
        title: "Hotels",
        description: "Peaceful places to stay",
      },
      {
        path: "/packages",
        title: "Vacation Packages",
        description: "Complete gentle journeys",
      },
    ],
  },
  {
    id: "experience",
    title: "Journey Experience",
    icon: <FiMap />,
    pages: [
      {
        path: "/itinerary",
        title: "Your Itinerary",
        description: "View and edit your travel plans",
      },
      {
        path: "/group-trips",
        title: "Group Travel",
        description: "Join gentle group journeys",
      },
      {
        path: "/seasonal-alerts",
        title: "Seasonal Awareness",
        description: "Gentle updates for your travels",
      },
      {
        path: "/reviews",
        title: "Traveler Reflections",
        description: "Insights from fellow journeyers",
      },
      {
        path: "/gallery",
        title: "Gallery",
        description: "Calming travel inspiration",
      },
    ],
  },
  {
    id: "profile",
    title: "Your Profile",
    icon: <FiUser />,
    pages: [
      {
        path: "/profile",
        title: "Profile Overview",
        description: "Your travel preferences",
      },
      {
        path: "/profile/bookings",
        title: "Your Bookings",
        description: "Manage upcoming journeys",
      },
      {
        path: "/profile/favorites",
        title: "Saved Journeys",
        description: "Gentle places you love",
      },
      {
        path: "/profile/preferences",
        title: "Preferences",
        description: "Adjust your comfort settings",
      },
      {
        path: "/profile/history",
        title: "Travel History",
        description: "Your past gentle journeys",
      },
    ],
  },
  {
    id: "support",
    title: "Help & Support",
    icon: <FiHelpCircle />,
    pages: [
      {
        path: "/support",
        title: "Help Center",
        description: "Gentle assistance",
      },
      {
        path: "/faq",
        title: "FAQs",
        description: "Calm answers to common questions",
      },
      {
        path: "/contact",
        title: "Contact Us",
        description: "Reach out gently",
      },
      {
        path: "/accessibility",
        title: "Accessibility",
        description: "Our gentle approach to access",
      },
      {
        path: "/offline-mode",
        title: "Offline Mode",
        description: "Travel information without connection",
      },
    ],
  },
  {
    id: "about",
    title: "About HolidayGo",
    icon: <FiInfo />,
    pages: [
      {
        path: "/features",
        title: "Our Features",
        description: "Gentle tools for your journey",
      },
      {
        path: "/trust",
        title: "Trust & Safety",
        description: "Our commitment to your peace",
      },
      {
        path: "/privacy",
        title: "Privacy Policy",
        description: "How we protect your information",
      },
      {
        path: "/terms",
        title: "Terms of Service",
        description: "Our gentle agreement",
      },
      {
        path: "/explain-ai",
        title: "About Our AI",
        description: "Understanding your gentle companions",
      },
    ],
  },
];

// -----------------------------------------------------------------------------
// Page component
// -----------------------------------------------------------------------------

export default function SitemapPage() {
  const router = useRouter();
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Emotional and cognitive state
  const resonance = useEmotionalResonance() as any;
  const { cognitiveLoad } = useCognitiveLoad();
  void cognitiveLoad; // currently unused, but wired in

  // Soulprint continuity (wired but not used directly here)
  const { soulprint } = useSoulprintContinuity();
  void soulprint;

  // Navigation state
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  // Accessibility styles – ensure correct type for style prop
  const dyslexiaStyles: CSSProperties | undefined =
    (applyDyslexiaStyles(resonance?.accessibilityPreferences) as
      | CSSProperties
      | undefined) || undefined;

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const sectionElement = sectionRefs.current[sectionId];
    if (sectionElement) {
      sectionElement.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  };

  const navigateTo = (path: string) => {
    setIsNavigating(true);
    setTimeout(() => {
      router.push(path);
    }, 400);
  };

  // Entropy safety net – mirrors other pages using same pattern
  if (resonance?.entropy > 0.85) {
    return (
      <CaptainFailSafeAny error="Navigation complexity threshold exceeded">
        <MissTrivFallbackAny
          context="sitemap"
          resonance={resonance}
          options={[
            {
              label: "Return to safety",
              action: () => router.push("/"),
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
            <GentleTitle level="h1">Gentle Journey Map</GentleTitle>
            <p className="text-resonance-600 mt-2">
              A calm overview of our peaceful travel space.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ResonanceIndicator value={resonance?.stability ?? 0} />
          </div>
        </div>

        {/* Quick Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-8">
          {SITE_STRUCTURE.map((section) => (
            <button
              key={section.id}
              onClick={() => scrollToSection(section.id)}
              className={`p-3 rounded-lg flex flex-col items-center transition-all ${
                activeSection === section.id
                  ? "bg-resonance-500 text-white shadow-gentle"
                  : "bg-calm-100 text-resonance-700 hover:bg-calm-200"
              }`}
            >
              <div className="text-2xl mb-2">{section.icon}</div>
              <span className="text-center text-sm font-gentle">
                {section.title}
              </span>
            </button>
          ))}
        </div>

        {/* Site Structure */}
        <div className="space-y-10">
          {SITE_STRUCTURE.map((section) => (
            <section
              key={section.id}
              id={`section-${section.id}`}
              ref={(el) => {
                sectionRefs.current[section.id] = el;
              }}
              className="pb-6 border-b border-calm-200 last:border-0"
            >
              <div className="flex items-center mb-6">
                <div
                  className={`text-2xl mr-3 ${
                    activeSection === section.id
                      ? "text-resonance-500"
                      : "text-resonance-700"
                  }`}
                >
                  {section.icon}
                </div>
                <h2 className="text-2xl font-gentle text-resonance-800">
                  {section.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.pages.map((page) => (
                  <EmotionalCard
                    key={page.path}
                    emotion="trust"
                    intensity={resonance?.intensity ?? 0.5}
                    className="hover:shadow-gentle transition-all cursor-pointer"
                    onClick={() => navigateTo(page.path)}
                  >
                    <div className="space-y-2">
                      <h3 className="text-lg font-gentle text-resonance-800">
                        {page.title}
                      </h3>
                      <p className="text-resonance-600">
                        {page.description}
                      </p>
                      <div className="text-resonance-500 text-sm mt-2">
                        {page.path}
                      </div>
                    </div>
                  </EmotionalCard>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Navigation indicator */}
        {isNavigating && (
          <div className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50">
            <div className="text-center p-6 bg-white rounded-xl shadow-gentle border border-calm-300">
              <DogsBodLoader />
              <p className="mt-4 text-resonance-600">
                Preparing a gentle path…
              </p>
            </div>
          </div>
        )}
      </div>
    </CalmSection>
  );
}
