"use client";
// app/search/filters/page.tsx

import { useState } from "react";
import { useRouter } from "next/navigation";

import GentleTitle from "@/components/ui/GentleTitle";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";

import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";

// Relax DogsBodLoader typing so we can pass message/emotionalState without TS complaints
const DogsBodLoaderAny = DogsBodLoader as any;

type EmotionalTone = "calm" | "joyful" | "reflective" | "cautious";
type Pace = "slow" | "medium" | "fast";

interface FilterState {
  emotionalTone: EmotionalTone;
  budgetMin: number;
  budgetMax: number;
  adults: number;
  children: number;
  accessibility: {
    dyslexiaFriendly: boolean;
    lowSensory: boolean;
    mobilityAccess: boolean;
    quietSpaces: boolean;
  };
  pace: Pace;
}

export default function SearchFiltersPage() {
  const router = useRouter();
  const { resonanceLevel } = useEmotionalResonance();
  const { currentLoad } = useCognitiveLoad();

  const [filters, setFilters] = useState<FilterState>({
    emotionalTone: "calm",
    budgetMin: 500,
    budgetMax: 2000,
    adults: 1,
    children: 0,
    accessibility: {
      dyslexiaFriendly: true,
      lowSensory: false,
      mobilityAccess: false,
      quietSpaces: true,
    },
    pace: "medium",
  });

  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApplyFilters = async () => {
    setIsApplying(true);
    setError(null);

    try {
      // Gentle delay – replace with real API / persistence later
      await new Promise((resolve) => setTimeout(resolve, 600));

      // In a real build, you'd serialize filters into the query string or state
      router.push("/search/results");
    } catch {
      setError("Filters couldn’t be applied gently. Please try again.");
    } finally {
      setIsApplying(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      emotionalTone: "calm",
      budgetMin: 500,
      budgetMax: 2000,
      adults: 1,
      children: 0,
      accessibility: {
        dyslexiaFriendly: true,
        lowSensory: false,
        mobilityAccess: false,
        quietSpaces: true,
      },
      pace: "medium",
    });
  };

  const updateBudget = (min: number, max: number) => {
    setFilters((prev) => ({
      ...prev,
      budgetMin: min,
      budgetMax: max,
    }));
  };

  const updateAccessibility = (
    key: keyof FilterState["accessibility"]
  ): void => {
    setFilters((prev) => ({
      ...prev,
      accessibility: {
        ...prev.accessibility,
        [key]: !prev.accessibility[key],
      },
    }));
  };

  const budgetWidthPercent = (() => {
    const min = 300;
    const max = 10000;
    const clampedMin = Math.min(Math.max(filters.budgetMin, min), max);
    const clampedMax = Math.min(Math.max(filters.budgetMax, min), max);
    const total = max - min;
    const left = ((clampedMin - min) / total) * 100;
    const width = ((clampedMax - clampedMin) / total) * 100;
    return { left, width };
  })();

  return (
    <CalmSection
      title="Journey Filters"
      subtitle="Shape your search around comfort, budget, and sensory needs"
    >
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <GentleTitle level={1}>Search Filters</GentleTitle>
            <p className="text-resonance-600 mt-1">
              Tune your results to match how you actually travel, not how
              brochures think you do.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* ResonanceIndicator reads from context; no level/value prop */}
            <ResonanceIndicator size="small" showValue />
          </div>
        </div>

        <div className="space-y-6">
          {/* Emotional tone */}
          <EmotionalCard>
            <div className="flex flex-col gap-3">
              <div>
                <h2 className="text-base font-gentle text-resonance-800">
                  Emotional Tone
                </h2>
                <p className="text-sm text-resonance-600 mt-1">
                  How should this trip feel at its core?
                </p>
              </div>
              <div className="mt-2 flex flex-wrap gap-3">
                {(["calm", "joyful", "reflective", "cautious"] as EmotionalTone[]).map(
                  (tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, emotionalTone: tone }))
                      }
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        filters.emotionalTone === tone
                          ? "bg-resonance-500 text-white shadow-gentle"
                          : "bg-calm-100 text-resonance-700 hover:bg-calm-200"
                      }`}
                    >
                      {tone.charAt(0).toUpperCase() + tone.slice(1)}
                    </button>
                  )
                )}
              </div>
            </div>
          </EmotionalCard>

          {/* Budget */}
          <EmotionalCard>
            <div className="flex flex-col gap-3">
              <div>
                <h2 className="text-base font-gentle text-resonance-800">
                  Budget (per person)
                </h2>
                <p className="text-sm text-resonance-600 mt-1">
                  Rough range you’re comfortable with. No judgment, just honesty.
                </p>
              </div>

              <div className="mt-2 max-w-md">
                <div className="flex justify-between text-sm text-resonance-700 mb-1">
                  <span>£{filters.budgetMin}</span>
                  <span>£{filters.budgetMax}</span>
                </div>

                <div className="relative h-6 mt-2">
                  {/* Track */}
                  <div className="absolute top-1/2 -translate-y-1/2 w-full h-2 bg-calm-200 rounded-full" />

                  {/* Active range bar */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 h-2 bg-resonance-300 rounded-full pointer-events-none"
                    style={{
                      left: `${budgetWidthPercent.left}%`,
                      width: `${budgetWidthPercent.width}%`,
                    }}
                  />

                  {/* Min slider */}
                  <input
                    type="range"
                    min={300}
                    max={10000}
                    value={filters.budgetMin}
                    onChange={(e) =>
                      updateBudget(parseInt(e.target.value, 10), filters.budgetMax)
                    }
                    className="absolute w-full h-2 opacity-0 cursor-pointer"
                    aria-label="Minimum budget"
                  />

                  {/* Max slider */}
                  <input
                    type="range"
                    min={300}
                    max={10000}
                    value={filters.budgetMax}
                    onChange={(e) =>
                      updateBudget(filters.budgetMin, parseInt(e.target.value, 10))
                    }
                    className="absolute w-full h-2 opacity-0 cursor-pointer"
                    aria-label="Maximum budget"
                  />
                </div>

                <div className="flex gap-3 mt-4 text-sm">
                  <BudgetChip
                    label="Gentle"
                    max={1500}
                    currentMax={filters.budgetMax}
                    onClick={(max) => updateBudget(300, max)}
                  />
                  <BudgetChip
                    label="Comfort"
                    max={3000}
                    currentMax={filters.budgetMax}
                    onClick={(max) => updateBudget(800, max)}
                  />
                  <BudgetChip
                    label="Indulgent"
                    max={6000}
                    currentMax={filters.budgetMax}
                    onClick={(max) => updateBudget(1500, max)}
                  />
                </div>
              </div>
            </div>
          </EmotionalCard>

          {/* Travellers */}
          <EmotionalCard>
            <div className="flex flex-col gap-3">
              <div>
                <h2 className="text-base font-gentle text-resonance-800">
                  Travellers
                </h2>
                <p className="text-sm text-resonance-600 mt-1">
                  Who’s actually coming along for the ride?
                </p>
              </div>

              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
                {/* Adults */}
                <CounterRow
                  label="Adults"
                  value={filters.adults}
                  min={1}
                  max={8}
                  onChange={(val) =>
                    setFilters((prev) => ({ ...prev, adults: val }))
                  }
                />
                {/* Children */}
                <CounterRow
                  label="Children"
                  value={filters.children}
                  min={0}
                  max={6}
                  onChange={(val) =>
                    setFilters((prev) => ({ ...prev, children: val }))
                  }
                />
              </div>
            </div>
          </EmotionalCard>

          {/* Pace */}
          <EmotionalCard>
            <div className="flex flex-col gap-3">
              <div>
                <h2 className="text-base font-gentle text-resonance-800">
                  Journey Pace
                </h2>
                <p className="text-sm text-resonance-600 mt-1">
                  How intense should the schedule feel?
                </p>
              </div>

              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-md">
                {[
                  { value: "slow", label: "Gentle flow" },
                  { value: "medium", label: "Balanced" },
                  { value: "fast", label: "Full throttle" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        pace: item.value as Pace,
                      }))
                    }
                    className={`p-3 rounded-lg text-sm transition-all ${
                      filters.pace === item.value
                        ? "bg-resonance-500 text-white shadow-gentle"
                        : "bg-calm-100 text-resonance-700 hover:bg-calm-200"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </EmotionalCard>

          {/* Accessibility / comfort needs */}
          <EmotionalCard>
            <div className="flex flex-col gap-3">
              <div>
                <h2 className="text-base font-gentle text-resonance-800">
                  Comfort & Accessibility
                </h2>
                <p className="text-sm text-resonance-600 mt-1">
                  Toggle anything that matters to your body or brain.
                </p>
              </div>

              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <TogglePill
                  label="Dyslexia friendly"
                  active={filters.accessibility.dyslexiaFriendly}
                  onClick={() => updateAccessibility("dyslexiaFriendly")}
                />
                <TogglePill
                  label="Low sensory"
                  active={filters.accessibility.lowSensory}
                  onClick={() => updateAccessibility("lowSensory")}
                />
                <TogglePill
                  label="Mobility access"
                  active={filters.accessibility.mobilityAccess}
                  onClick={() => updateAccessibility("mobilityAccess")}
                />
                <TogglePill
                  label="Quiet spaces"
                  active={filters.accessibility.quietSpaces}
                  onClick={() => updateAccessibility("quietSpaces")}
                />
              </div>
            </div>
          </EmotionalCard>

          {/* Error */}
          {error && (
            <div className="bg-compassion-100 border border-compassion-300 text-compassion-700 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 flex flex-wrap gap-4 border-t border-calm-200 mt-2">
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-3 rounded-lg bg-calm-200 text-resonance-700 hover:bg-calm-300 font-gentle transition-colors"
            >
              Reset gently
            </button>

            <button
              type="button"
              onClick={handleApplyFilters}
              disabled={isApplying}
              className="px-6 py-3 rounded-lg bg-resonance-500 text-white hover:bg-resonance-600 font-gentle transition-colors disabled:opacity-70 flex items-center"
            >
              {isApplying ? (
                <>
                  <DogsBodLoaderAny
                    message="Tuning your search..."
                    emotionalState="calm"
                    cognitiveLoad={currentLoad}
                  />
                </>
              ) : (
                "Apply filters"
              )}
            </button>
          </div>

          {/* Cognitive-load hint */}
          {currentLoad > 0.5 && (
            <p className="text-sm text-resonance-600 mt-2">
              We’ll automatically reduce result density a bit to keep this
              easier to process.
            </p>
          )}
        </div>
      </div>
    </CalmSection>
  );
}

/* ===== Helper components ===== */

interface BudgetChipProps {
  label: string;
  max: number;
  currentMax: number;
  onClick: (max: number) => void;
}

function BudgetChip({ label, max, currentMax, onClick }: BudgetChipProps) {
  const active = currentMax === max;
  return (
    <button
      type="button"
      onClick={() => onClick(max)}
      className={`flex-1 text-center py-2 rounded-lg text-xs sm:text-sm transition-colors ${
        active
          ? "bg-resonance-500 text-white"
          : "bg-calm-100 text-resonance-700 hover:bg-calm-200"
      }`}
    >
      <div>{label}</div>
      <div className="font-gentle">≤ £{max}</div>
    </button>
  );
}

interface CounterRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

function CounterRow({ label, value, min, max, onChange }: CounterRowProps) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));

  return (
    <div className="flex items-center justify-between">
      <span className="text-resonance-700">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={dec}
          className="w-8 h-8 rounded-full bg-calm-200 text-resonance-700 flex items-center justify-center hover:bg-calm-300 transition-colors"
          aria-label={`Decrease ${label}`}
        >
          -
        </button>
        <span className="text-xl font-gentle min-w-[32px] text-center">
          {value}
        </span>
        <button
          type="button"
          onClick={inc}
          className="w-8 h-8 rounded-full bg-calm-200 text-resonance-700 flex items-center justify-center hover:bg-calm-300 transition-colors"
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

interface TogglePillProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function TogglePill({ label, active, onClick }: TogglePillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full p-3 rounded-lg text-sm flex items-center transition-colors ${
        active
          ? "bg-compassion-500 text-white"
          : "bg-calm-100 text-resonance-700 hover:bg-calm-200"
      }`}
    >
      <span className="mr-2">{active ? "✓" : ""}</span>
      <span>{label}</span>
    </button>
  );
}
