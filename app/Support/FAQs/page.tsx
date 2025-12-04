// @ts-nocheck
"use client";
// app/Support/FAQs/page.tsx

import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type ComponentType,
  type CSSProperties,
} from "react";
import { useRouter } from "next/navigation";
import { FiSearch, FiChevronDown, FiChevronUp } from "react-icons/fi";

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

// Loosen types for agents so TS doesn’t complain about custom props/children
const CaptainFailSafeAny = CaptainFailSafe as ComponentType<any>;
const MissTrivFallbackAny = MissTrivFallback as ComponentType<any>;
// Loosen CMatrix and CartElleOverlay typing to avoid react-three-fiber prop constraints
const CMatrixAny = CMatrix as ComponentType<any>;
const CartElleOverlayAny = CartElleOverlay as ComponentType<any>;

// -----------------------------------------------------------------------------
// Local utility helpers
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
  emotion: "calm" | "cautious" | "supportive" | "trust";
  intensity: number;
  className?: string;
  children: ReactNode;
};

function EmotionalCard({
  emotion,
  intensity,
  className,
  children,
}: EmotionalCardProps) {
  const clamped = Math.min(Math.max(intensity ?? 0.5, 0), 1);

  let baseColor = "bg-white";
  if (emotion === "calm") baseColor = "bg-calm-50";
  else if (emotion === "cautious") baseColor = "bg-cautious-50";
  else if (emotion === "supportive") baseColor = "bg-compassion-50";
  else if (emotion === "trust") baseColor = "bg-resonance-50";

  return (
    <div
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
// Types
// -----------------------------------------------------------------------------

type FAQCategory = {
  id: string;
  title: string;
  description: string;
  emotionalTone: "calm" | "cautious" | "supportive";
};

type FAQItem = {
  id: string;
  question: string;
  answer: string;
  categoryId: string;
  keywords: string[];
  emotionalWeight: "light" | "medium" | "heavy";
  lastUpdated: string;
};

// -----------------------------------------------------------------------------
// Page component
// -----------------------------------------------------------------------------

export default function FAQPage() {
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
  const { getFAQs } = useMissTriv();

  // FAQ state
  const [categories, setCategories] = useState<FAQCategory[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [filteredFaqs, setFilteredFaqs] = useState<FAQItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<string[]>([]);

  // Accessibility styles – ensure correct type for style prop
  const dyslexiaStyles: CSSProperties | undefined =
    (applyDyslexiaStyles(resonance?.accessibilityPreferences) as
      | CSSProperties
      | undefined) || undefined;

  // Load FAQs from Miss Triv
  useEffect(() => {
    const fetchFAQs = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Simulate API call with gentle delay
        await neurodiverseTime(600);

        const { categories: faqCategories, items: faqItems } = await getFAQs();

        setCategories(faqCategories);
        setFaqs(faqItems);
        setFilteredFaqs(faqItems);

        // Auto-expand first category
        if (faqCategories.length > 0) {
          setExpandedCategoryIds([faqCategories[0].id]);
        }
      } catch (err) {
        setError("Gentle answers couldn't be found. Please try again.");
        updateResonance({
          entropy: Math.min((resonance?.entropy ?? 0) + 0.2, 0.8),
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchFAQs();
  }, [getFAQs, updateResonance, resonance?.entropy]);

  // Filter FAQs based on search query
  useEffect(() => {
    if (!searchQuery) {
      setFilteredFaqs(faqs);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.keywords.some((kw) => kw.toLowerCase().includes(query)),
    );

    setFilteredFaqs(filtered);

    // Auto-expand categories with results
    const categoryIdsWithResults = [
      ...new Set(filtered.map((faq) => faq.categoryId)),
    ];
    setExpandedCategoryIds(categoryIdsWithResults);
  }, [searchQuery, faqs]);

  const handleCategoryToggle = (categoryId: string) => {
    if (expandedCategoryIds.includes(categoryId)) {
      setExpandedCategoryIds(
        expandedCategoryIds.filter((id) => id !== categoryId),
      );
    } else {
      setExpandedCategoryIds([...expandedCategoryIds, categoryId]);
    }
  };

  const handleQuestionToggle = (faqId: string) => {
    setActiveQuestionId(activeQuestionId === faqId ? null : faqId);
  };

  const highlightMatches = (text: string) => {
    if (!searchQuery) return text;

    const regex = new RegExp(`(${searchQuery})`, "gi");
    return text.split(regex).map((part, index) =>
      part.toLowerCase() === searchQuery.toLowerCase() ? (
        <mark key={index} className="bg-voice-100 text-voice-800">
          {part}
        </mark>
      ) : (
        <span key={index}>{part}</span>
      ),
    );
  };

  // Entropy safety net
  if (resonance?.entropy > 0.85) {
    return (
      <CaptainFailSafeAny error="FAQ complexity threshold exceeded">
        <MissTrivFallbackAny
          context="faqs"
          resonance={resonance}
          options={[
            {
              label: "Simplify answers",
              action: () => updateResonance({ detailLevel: "low" }),
            },
            {
              label: "Contact support",
              action: () => router.push("/contact"),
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

      <div className="max-w-4xl mx-auto p-4" style={dyslexiaStyles}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <GentleTitle level="h1">Gentle Answers</GentleTitle>
            <p className="text-resonance-600 mt-1">
              Calm solutions for your journey questions
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ResonanceIndicator value={resonance?.stability ?? 0} />
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8">
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What gentle question can we answer?"
              className="w-full p-4 pl-12 text-lg border border-calm-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all"
              aria-label="Search FAQs"
            />
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-resonance-500 text-xl" />
          </div>

          {searchQuery && filteredFaqs.length > 0 && (
            <p className="text-resonance-600 mt-2">
              Found {filteredFaqs.length} gentle answer
              {filteredFaqs.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Loading / error / empty states */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <DogsBodLoader />
              <p className="mt-4 text-resonance-600">
                Gathering gentle answers...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-compassion-100 p-4 rounded-lg text-center">
            <p className="text-compassion-700">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-3 px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
            >
              Try Again Gently
            </button>
          </div>
        ) : filteredFaqs.length === 0 ? (
          <div className="text-center py-10 bg-calm-50 rounded-xl">
            <div className="bg-resonance-100 text-resonance-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiSearch className="text-2xl" />
            </div>
            <h3 className="text-xl font-gentle text-resonance-800 mb-2">
              No Gentle Answers Found
            </h3>
            <p className="text-resonance-600 max-w-md mx-auto">
              We couldn&apos;t find answers matching your search. Try different
              words or contact our gentle support team.
            </p>
            <button
              onClick={() => router.push("/contact")}
              className="mt-6 px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
            >
              Contact Support
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Cognitive load notice */}
            {cognitiveLoad > 0.5 && (
              <div className="bg-calm-100 p-3 rounded-lg border border-calm-300">
                <p className="text-resonance-700">
                  Showing only{" "}
                  {
                    categories.filter((c) =>
                      expandedCategoryIds.includes(c.id),
                    ).length
                  }{" "}
                  categories to keep things gentle.
                </p>
              </div>
            )}

            {/* Categories with FAQs */}
            {categories
              .filter((category) =>
                filteredFaqs.some((faq) => faq.categoryId === category.id),
              )
              .map((category) => {
                const categoryFaqs = filteredFaqs.filter(
                  (faq) => faq.categoryId === category.id,
                );

                return (
                  <EmotionalCard
                    key={category.id}
                    emotion={category.emotionalTone}
                    intensity={resonance?.intensity ?? 0.5}
                    className="overflow-hidden"
                  >
                    <button
                      onClick={() => handleCategoryToggle(category.id)}
                      className="w-full text-left p-4 flex justify-between items-center"
                      aria-expanded={expandedCategoryIds.includes(category.id)}
                    >
                      <div>
                        <h2 className="text-xl font-gentle text-resonance-800">
                          {category.title}
                        </h2>
                        <p className="text-resonance-600">
                          {category.description}
                        </p>
                      </div>
                      {expandedCategoryIds.includes(category.id) ? (
                        <FiChevronUp className="text-resonance-500 text-xl flex-shrink-0" />
                      ) : (
                        <FiChevronDown className="text-resonance-500 text-xl flex-shrink-0" />
                      )}
                    </button>

                    {expandedCategoryIds.includes(category.id) && (
                      <div className="border-t border-calm-200 p-4 space-y-4">
                        {categoryFaqs.map((faq) => {
                          const shortAnswer = localTruncate(faq.answer, 200);

                          return (
                            <div
                              key={faq.id}
                              id={`faq-${faq.id}`}
                              className={`border border-calm-300 rounded-lg transition-all ${
                                activeQuestionId === faq.id ? "bg-calm-50" : ""
                              }`}
                            >
                              <button
                                onClick={() => handleQuestionToggle(faq.id)}
                                className="w-full text-left p-4 flex justify-between items-start"
                                aria-expanded={activeQuestionId === faq.id}
                              >
                                <span className="font-gentle text-resonance-700">
                                  {highlightMatches(faq.question)}
                                </span>
                                {activeQuestionId === faq.id ? (
                                  <FiChevronUp className="text-resonance-500 text-xl flex-shrink-0 mt-1" />
                                ) : (
                                  <FiChevronDown className="text-resonance-500 text-xl flex-shrink-0 mt-1" />
                                )}
                              </button>

                              {activeQuestionId === faq.id && (
                                <div className="p-4 pt-0 border-t border-calm-200">
                                  <div className="text-resonance-600 prose prose-p:my-2">
                                    {resonance?.detailLevel === "high"
                                      ? highlightMatches(faq.answer)
                                      : highlightMatches(shortAnswer)}
                                  </div>
                                  <div className="flex flex-wrap gap-2 mt-4">
                                    {faq.keywords.map((keyword, index) => (
                                      <span
                                        key={index}
                                        className="bg-calm-100 text-resonance-700 px-3 py-1 rounded-full text-sm"
                                      >
                                        {keyword}
                                      </span>
                                    ))}
                                  </div>
                                  <div className="text-resonance-500 text-sm mt-3">
                                    Last updated:{" "}
                                    {new Date(
                                      faq.lastUpdated,
                                    ).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </EmotionalCard>
                );
              })}
          </div>
        )}

        {/* Contact CTA */}
        <div className="mt-10 bg-compassion-50 rounded-xl p-6 text-center border border-compassion-200">
          <h3 className="text-xl font-gentle text-resonance-800 mb-2">
            Need more gentle help?
          </h3>
          <p className="text-resonance-600 mb-4">
            Our support team is here with calm assistance.
          </p>
          <button
            onClick={() => router.push("/contact")}
            className="px-6 py-3 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors font-gentle"
          >
            Contact Support Gently
          </button>
        </div>
      </div>
    </CalmSection>
  );
}
