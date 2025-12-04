// app/TravelTips/page.tsx
"use client";

import { useState, useEffect } from "react";
import GentleTitle from "@/components/ui/GentleTitle";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import VoiceStatus from "@/components/voice/VoiceStatus";
import { HealMonitor } from "@/components/He@l/HealMonitor";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";
import MissTrivComponent from "@/components/agents/MissTriv";
import CartElleOverlay from "@/components/Mapseer/CartElleOverlay";
import { useSpeechInput } from "@/hooks/voice/useSpeechInput";

const MissTriv = MissTrivComponent as any;

const TIP_CATEGORIES = [
  { id: "planning", name: "Planning & Preparation", resonance: "calm" },
  { id: "packing", name: "Packing Smart", resonance: "organized" },
  { id: "transit", name: "During Transit", resonance: "patient" },
  { id: "destination", name: "At Destination", resonance: "curious" },
  { id: "wellness", name: "Emotional Wellness", resonance: "nurturing" },
  { id: "safety", name: "Safety & Security", resonance: "reassured" },
];

const TIP_RESONANCE: Record<string, string> = {
  calm: "bg-blue-50 border-blue-200",
  organized: "bg-green-50 border-green-200",
  patient: "bg-purple-50 border-purple-200",
  curious: "bg-amber-50 border-amber-200",
  nurturing: "bg-pink-50 border-pink-200",
  reassured: "bg-teal-50 border-teal-200",
};

// Local neurodiverse time helper to replace broken import
function neurodiverseTime(mode: "full" | "future"): string {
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

  const future = new Date(now.getTime() + 60 * 60 * 1000);
  return future.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const TravelTipsPage = () => {
  const [activeCategory, setActiveCategory] = useState(TIP_CATEGORIES[0].id);
  const [favoriteTips, setFavoriteTips] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [voicePrompt, setVoicePrompt] = useState("");
  const [travelSoulprint] = useState<string>("linked");

  // Emotional & cognitive hooks (cast to any to align with current runtime shape)
  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional.resonanceLevel ?? 0;
  const updateResonance =
    (emotional.updateResonance as (value: any) => void) || (() => {});

  const cognitive = useCognitiveLoad() as any;
  const cognitiveLoad: number = cognitive.cognitiveLoad ?? 0;
  const reduceLoad =
    (cognitive.reduceLoad as (value: number) => void) || (() => {});

  // Voice input
  const speech = useSpeechInput() as any;
  const { startListening, transcript, isListening } = speech || {};

  useEffect(() => {
    // Apply dyslexia-friendly styles
    const cleanup = applyDyslexiaStyles(true);

    // Set initial resonance
    updateResonance("calm");

    // Reduce cognitive load for information-rich content
    reduceLoad(0.5);

    // Time-of-day resonance tone
    const hour = new Date().getHours();
    const timeResonance =
      hour < 12 ? "fresh" : hour < 18 ? "balanced" : "reflective";
    updateResonance(timeResonance);

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (transcript) {
      setSearchQuery(String(transcript));
      setVoicePrompt("");
    }
  }, [transcript]);

  const handleVoiceSearch = () => {
    setVoicePrompt("What travel tips are you looking for?");
    if (startListening) startListening();
  };

  const toggleFavorite = (tipId: string) => {
    setFavoriteTips((prev) =>
      prev.includes(tipId)
        ? prev.filter((id) => id !== tipId)
        : [...prev, tipId]
    );
  };

  // Sample tips with emotional resonance mapping
  const getTipsForCategory = (categoryId: string) => {
    const tips = {
      planning: [
        {
          id: "p1",
          content:
            "Book accommodations near public transit to reduce decision fatigue",
          resonance: "calm",
        },
        {
          id: "p2",
          content: "Schedule buffer days between major travel segments",
          resonance: "organized",
        },
        {
          id: "p3",
          content:
            "Use Ms Trav-Elle to design itineraries based on your emotional energy levels",
          resonance: "nurturing",
        },
      ],
      packing: [
        {
          id: "pk1",
          content:
            "Pack clothes in packing cubes by outfit to minimize choices",
          resonance: "organized",
        },
        {
          id: "pk2",
          content:
            "Bring noise-canceling headphones for sensory overload protection",
          resonance: "reassured",
        },
        {
          id: "pk3",
          content:
            "Use compression socks for long flights to improve circulation",
            resonance: "nurturing",
        },
      ],
      transit: [
        {
          id: "t1",
          content:
            "Arrive at stations 90 minutes early to reduce time pressure anxiety",
          resonance: "calm",
        },
        {
          id: "t2",
          content: "Use Carter maps to pre-visualize transit routes",
          resonance: "organized",
        },
        {
          id: "t3",
          content:
            "Set vibration alerts for boarding calls if auditory notifications cause stress",
          resonance: "reassured",
        },
      ],
      destination: [
        {
          id: "d1",
          content:
            "Begin each day with one 'anchor activity' to provide structure",
          resonance: "organized",
        },
        {
          id: "d2",
          content:
            "Use Cart-Elle overlays to preview emotional atmosphere of locations",
          resonance: "curious",
        },
        {
          id: "d3",
          content: "Identify 'quiet zones' on Carter maps for sensory breaks",
          resonance: "reassured",
        },
      ],
      wellness: [
        {
          id: "w1",
          content: "Schedule daily resonance checks with Oracle stabilization",
          resonance: "nurturing",
        },
        {
          id: "w2",
          content: "Use Ch@ voice journaling to process travel experiences",
          resonance: "calm",
        },
        {
          id: "w3",
          content:
            "Practice box breathing during transitions: 4s in, 4s hold, 4s out",
          resonance: "patient",
        },
      ],
      safety: [
        {
          id: "s1",
          content: "Enable He@l monitoring for automatic distress detection",
          resonance: "reassured",
        },
        {
          id: "s2",
          content:
            "Share your soulprint ID with trusted contacts for emergency tracing",
          resonance: "organized",
        },
        {
          id: "s3",
          content: "Use Captain F@il-Safe mode in unfamiliar environments",
          resonance: "calm",
        },
      ],
    };

    return tips[categoryId as keyof typeof tips] || [];
  };

  const filteredTips = getTipsForCategory(activeCategory).filter((tip) =>
    tip.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <CalmSection title="Gentle Travel Guidance">
      <div className="max-w-6xl mx-auto pb-20">
        <HealMonitor />
        <DogsBodLoader />
        {/* Cart-Elle overlay uses its own internal props/context */}
        <CartElleOverlay />

        <div className="mb-8">
          <GentleTitle level={1} className="mb-4">
            Gentle Travel Guidance
          </GentleTitle>
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <ResonanceIndicator />
            <VoiceStatus />
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
              Soulprint: {travelSoulprint}
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800">
              {neurodiverseTime("full")}
            </span>
          </div>

          <p className="mb-6 max-w-3xl">
            Carefully curated guidance for neurodiverse travelers and emotionally
            sensitive journeys. All tips are resonance-verified by Oracle and
            emotionally attuned by Ms Trav-Elle.
          </p>
        </div>

        {/* Search and Voice Controls */}
        <div className="mb-10">
          <EmotionalCard title="Search & Voice Controls">
            <p className="text-sm text-gray-600 mb-4">
              Use text or voice to find travel tips that match your current needs.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-[300px]">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find calm guidance..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                  />
                  {voicePrompt && (
                    <div className="absolute top-full left-0 mt-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-lg animate-pulse">
                      {voicePrompt}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={handleVoiceSearch}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all ${
                    isListening
                      ? "bg-amber-500 text-white"
                      : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                  }`}
                >
                  <span className="relative flex h-3 w-3">
                    {isListening && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-3 w-3 ${
                        isListening ? "bg-red-500" : "bg-gray-500"
                      }`}
                    ></span>
                  </span>
                  Voice Search
                </button>

                <MissTriv message="Say 'packing tips' or 'emotional wellness guidance' to refine what you see." />
              </div>
            </div>
          </EmotionalCard>
        </div>

        {/* Category Navigation */}
        <div className="mb-10 overflow-x-auto">
          <div className="flex flex-wrap gap-2 min-w-max pb-2">
            {TIP_CATEGORIES.map((category) => (
              <button
                key={category.id}
                id={category.id}
                onClick={() => {
                  setActiveCategory(category.id);
                  updateResonance(category.resonance as any);
                }}
                className={`px-5 py-3 rounded-full transition-all whitespace-nowrap ${
                  activeCategory === category.id
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tips Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {filteredTips.length > 0 ? (
            filteredTips.map((tip) => (
              <div key={tip.id} className="transition-all hover:shadow-lg">
                <EmotionalCard title="Travel Tip">
                  <div className="flex">
                    <div
                      className={`flex-1 pr-4 border-r-2 ${
                        TIP_RESONANCE[
                          tip.resonance as keyof typeof TIP_RESONANCE
                        ] || ""
                      }`}
                    >
                      <p className="mb-4">{tip.content}</p>
                      <div className="text-sm text-gray-600">
                        Resonance: {tip.resonance}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleFavorite(tip.id)}
                      className="flex items-center justify-center w-12 h-12 ml-4"
                      aria-label={
                        favoriteTips.includes(tip.id)
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                    >
                      {favoriteTips.includes(tip.id) ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-6 h-6 text-amber-500"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-6 h-6 text-gray-400"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </EmotionalCard>
              </div>
            ))
          ) : (
            <div className="col-span-full">
              <EmotionalCard title="No Tips Found">
                <div className="text-center py-10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-16 w-16 mx-auto text-gray-400 mb-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <h3 className="text-xl font-medium mb-2">No tips found</h3>
                  <p>Try a different search term or browse other categories.</p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory("wellness");
                    }}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Show Emotional Wellness Tips
                  </button>
                </div>
              </EmotionalCard>
            </div>
          )}
        </div>

        {/* Favorites Section */}
        {favoriteTips.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <GentleTitle level={2}>Your Calm Collection</GentleTitle>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                {favoriteTips.length} saved
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {favoriteTips.map((tipId) => {
                // Find the tip across all categories
                let favoriteTip: { id: string; content: string } | null = null;
                for (const category of TIP_CATEGORIES) {
                  const tip = getTipsForCategory(category.id).find(
                    (t) => t.id === tipId
                  );
                  if (tip) {
                    favoriteTip = tip;
                    break;
                  }
                }

                if (!favoriteTip) return null;

                const sourceCategory = TIP_CATEGORIES.find((c) =>
                  getTipsForCategory(c.id).some(
                    (t) => t.id === favoriteTip!.id
                  )
                );

                return (
                  <div
                    key={favoriteTip.id}
                    className="bg-amber-50 border-amber-200"
                  >
                    <EmotionalCard title="Saved Travel Tip">
                      <div className="flex items-start">
                        <div className="flex-1">
                          <p className="mb-2">{favoriteTip.content}</p>
                          <div className="text-sm text-amber-700">
                            From: {sourceCategory?.name ?? "Travel Tips"}
                          </div>
                        </div>
                        <button
                          onClick={() => toggleFavorite(favoriteTip.id)}
                          className="ml-4 mt-1"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-5 h-5 text-amber-500"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                    </EmotionalCard>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Oracle Guidance */}
        <EmotionalCard title="Oracle Resonance Guidance">
          <p className="text-sm text-gray-600 mb-4">
            High-level resonance suggestions for your next journey.
          </p>
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
              <span className="text-2xl">🌌</span>
            </div>

            <div className="flex-1">
              <GentleTitle level={2} className="mb-3">
                Oracle Resonance Guidance
              </GentleTitle>
              <p className="mb-4">
                Travel creates resonance shifts in your soulprint. Based on current
                seasonal patterns:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Current Tone</h3>
                  <p>Reflective – good for planning restorative journeys.</p>
                </div>

                <div className="p-4 bg-teal-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Suggested Focus</h3>
                  <p>Emotional recovery spaces and sensory-safe environments.</p>
                </div>
              </div>

              <button
                onClick={() => {
                  // Placeholder for future Ch@ integration hook
                  void cognitiveLoad;
                }}
                className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Ask for Personalized Journey Guidance
              </button>
            </div>
          </div>
        </EmotionalCard>
      </div>
    </CalmSection>
  );
};

export default TravelTipsPage;
