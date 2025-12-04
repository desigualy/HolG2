"use client";
// app/search/index/page.tsx

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { FiSearch, FiHeart, FiFilter } from "react-icons/fi";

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

export default function SearchIndexPage() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Emotional and cognitive state – follow same shape as Reviews page
  const { resonanceLevel } = useEmotionalResonance();
  const numericResonance: number = Number(resonanceLevel as any) || 0;
  const { currentLoad } = useCognitiveLoad();

  const [query, setQuery] = useState("");
  const [emotionalTone, setEmotionalTone] = useState<EmotionalTone>("calm");
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Very simple local “suggestion” logic (no Ms Trav-Elle hook, so we fake it client-side)
  useEffect(() => {
    if (!query || query.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const baseSuggestions = [
      "calm lakeside cabins",
      "quiet forest retreats",
      "low-sensory city stays",
      "joyful coastal villages",
      "reflective mountain walks",
    ];

    const q = query.toLowerCase();
    const filtered = baseSuggestions.filter((s) => s.toLowerCase().includes(q));
    const fallback = filtered.length ? filtered : baseSuggestions.slice(0, 3);

    const timer = setTimeout(() => {
      setSuggestions(fallback);
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    setError(null);

    try {
      // update local recent list
      setRecentSearches((prev) => {
        const next = [
          query,
          ...prev.filter((s) => s.toLowerCase() !== query.toLowerCase()),
        ];
        return next.slice(0, 10);
      });

      // simulate gentle API delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      router.push(
        `/search/results?q=${encodeURIComponent(query)}&tone=${emotionalTone}`,
      );
    } catch {
      setError("Search couldn’t begin gently. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleSuggestionClick = (value: string) => {
    setQuery(value);
    setTimeout(() => handleSearch(), 100);
  };

  const handleRecentClick = (value: string) => {
    setQuery(value);
    setTimeout(() => handleSearch(), 100);
  };

  return (
    <CalmSection
      title="Find Your Gentle Journey"
      subtitle="Search with comfort, not chaos."
    >
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <GentleTitle level={1}>Find Your Gentle Journey</GentleTitle>
          <p className="text-resonance-600 mt-2 text-center">
            Describe where you’d like to go, or how you’d like it to feel.
          </p>

          <div className="mt-4 flex items-center gap-3">
            {/* ResonanceIndicator reads from context; no level/value prop */}
            <ResonanceIndicator size="small" showValue />
            <span className="text-xs text-resonance-500">
              Resonance level: {Math.round(numericResonance * 100)}%
            </span>
          </div>
        </div>

        {/* Search input */}
        <div className="relative mb-6">
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. calm lakeside cabin, low-sensory city break..."
              className="w-full p-4 pl-11 pr-28 text-base border border-calm-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all"
              aria-label="Search for journeys"
            />
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-resonance-500 text-lg" />

            <button
              type="button"
              onClick={handleSearch}
              disabled={isSearching || !query.trim()}
              className={`absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-full text-sm font-gentle transition-colors ${
                isSearching || !query.trim()
                  ? "bg-calm-200 text-calm-500"
                  : "bg-resonance-500 text-white hover:bg-resonance-600"
              }`}
            >
              Search
            </button>
          </div>

          {/* Suggestions dropdown */}
          {suggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-calm-300 rounded-xl shadow-gentle overflow-hidden">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSuggestionClick(s)}
                  className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-calm-100 border-b border-calm-200 last:border-b-0"
                >
                  <FiSearch className="text-resonance-500 flex-shrink-0" />
                  <span className="truncate">{s}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Emotional tone selector */}
        <EmotionalCard>
          <div className="flex flex-col gap-3">
            <div className="text-center">
              <h2 className="text-base font-gentle text-resonance-800">
                Emotional Tone
              </h2>
              <p className="text-sm text-resonance-600 mt-1">
                How do you want this trip to feel at its core?
              </p>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {(["calm", "joyful", "reflective", "cautious"] as EmotionalTone[]).map(
                (tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => setEmotionalTone(tone)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      emotionalTone === tone
                        ? "bg-resonance-500 text-white shadow-gentle"
                        : "bg-calm-100 text-resonance-700 hover:bg-calm-200"
                    }`}
                  >
                    {tone.charAt(0).toUpperCase() + tone.slice(1)}
                  </button>
                ),
              )}
            </div>
          </div>
        </EmotionalCard>

        {/* Quick actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 mb-8">
          <button
            type="button"
            onClick={() => router.push("/search/filters")}
            className="p-4 bg-calm-100 rounded-xl hover:bg-calm-200 transition-colors flex flex-col items-center"
          >
            <div className="bg-resonance-100 text-resonance-700 p-3 rounded-full mb-2">
              <FiFilter className="text-xl" />
            </div>
            <span className="text-resonance-700 font-gentle text-sm">
              Refine Search
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/profile/favorites")}
            className="p-4 bg-calm-100 rounded-xl hover:bg-calm-200 transition-colors flex flex-col items-center"
          >
            <div className="bg-compassion-100 text-compassion-700 p-3 rounded-full mb-2">
              <FiHeart className="text-xl" />
            </div>
            <span className="text-resonance-700 font-gentle text-sm">
              Favourites
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/destinations")}
            className="p-4 bg-calm-100 rounded-xl hover:bg-calm-200 transition-colors flex flex-col items-center"
          >
            <div className="bg-joy-100 text-joy-700 p-3 rounded-full mb-2">
              <span className="text-sm font-semibold">Go</span>
            </div>
            <span className="text-resonance-700 font-gentle text-sm">
              Destinations
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/recommendations")}
            className="p-4 bg-calm-100 rounded-xl hover:bg-calm-200 transition-colors flex flex-col items-center"
          >
            <div className="bg-reflective-100 text-reflective-700 p-3 rounded-full mb-2">
              <span className="text-sm font-semibold">★</span>
            </div>
            <span className="text-resonance-700 font-gentle text-sm">
              Recommendations
            </span>
          </button>
        </div>

        {/* Recent searches */}
        {recentSearches.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-gentle text-resonance-800 mb-3">
              Your recent searches
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recentSearches.map((s, i) => (
                <EmotionalCard key={i}>
                  <button
                    type="button"
                    onClick={() => handleRecentClick(s)}
                    className="w-full text-left flex items-center gap-2 text-sm text-resonance-700 hover:text-resonance-900"
                  >
                    <FiSearch className="flex-shrink-0" />
                    <span className="truncate">{s}</span>
                  </button>
                </EmotionalCard>
              ))}
            </div>
          </div>
        )}

        {/* Mood-based suggestion strip */}
        <div className="mb-6">
          <h2 className="text-lg font-gentle text-resonance-800 mb-3">
            Ideas for a {emotionalTone} mood
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {getMoodSuggestions(emotionalTone).map((item, idx) => (
              <EmotionalCard key={idx}>
                <div className="space-y-2">
                  <h3 className="text-sm font-gentle text-resonance-800">
                    {item.title}
                  </h3>
                  <p className="text-sm text-resonance-600">
                    {item.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery(item.title);
                      setTimeout(() => handleSearch(), 100);
                    }}
                    className="mt-1 text-xs text-resonance-600 hover:text-resonance-800"
                  >
                    Use this as a search
                  </button>
                </div>
              </EmotionalCard>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 bg-compassion-100 border border-compassion-300 text-compassion-700 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Searching overlay */}
        {isSearching && (
          <div className="fixed inset-0 bg-white/70 flex items-center justify-center z-40">
            <div className="bg-white border border-calm-300 rounded-xl shadow-gentle px-6 py-5 text-center">
              <DogsBodLoaderAny
                message="Finding gentle journeys..."
                emotionalState={emotionalTone}
                cognitiveLoad={currentLoad}
              />
              <p className="mt-3 text-sm text-resonance-600">
                Matching your search to calmer options…
              </p>
            </div>
          </div>
        )}
      </div>
    </CalmSection>
  );
}

/* ===== helpers ===== */

function getMoodSuggestions(tone: EmotionalTone) {
  switch (tone) {
    case "calm":
      return [
        {
          title: "Serene Lakeside Cabin",
          description: "Still water, soft light, minimal sensory load.",
        },
        {
          title: "Quiet Coastal Hideaway",
          description: "Gentle waves, long walks, warm blankets.",
        },
      ];
    case "joyful":
      return [
        {
          title: "Joyful Coastal Village",
          description: "Soft colours, friendly locals, optional social spaces.",
        },
        {
          title: "Light-hearted City Break",
          description: "Playful districts, street food, safe exploration.",
        },
      ];
    case "reflective":
      return [
        {
          title: "Forest Reflection Retreat",
          description: "Quiet trails, journaling spaces, warm cabins.",
        },
        {
          title: "Mountain Sunrise Lodge",
          description: "Early light, big skies, room to think.",
        },
      ];
    case "cautious":
      return [
        {
          title: "Structured City Sanctuary",
          description: "Predictable routes, clear signage, safety focus.",
        },
        {
          title: "Guided Group Retreat",
          description: "Supportive hosts, gentle schedules, clear plans.",
        },
      ];
    default:
      return [];
  }
}
