"use client";
// app/search/nl/page.tsx

import { useState } from "react";
import { FaRegLightbulb } from "react-icons/fa";
import { FiSend, FiHeart } from "react-icons/fi";

import GentleTitle from "@/components/ui/GentleTitle";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";

import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";

// Loosen loader typing so we can pass richer props without TS whining
const DogsBodLoaderAny = DogsBodLoader as any;

type EmotionalTone = "calm" | "joyful" | "reflective" | "cautious";

interface JourneyResult {
  name: string;
  description: string;
  rating: number;
  price?: number;
  tags: string[];
  emotionalTone: EmotionalTone;
}

export default function NaturalLanguageSearchPage() {
  const { resonanceLevel } = useEmotionalResonance();
  const numericResonance: number = Number(resonanceLevel as any) || 0;
  const { currentLoad } = useCognitiveLoad();

  const [query, setQuery] = useState("");
  const [emotionalTone, setEmotionalTone] = useState<EmotionalTone>("calm");
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<JourneyResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exampleQueries, setExampleQueries] = useState<string[]>([]);

  const loadExampleQueries = () => {
    setExampleQueries([
      "A quiet forest cabin with minimal sensory input",
      "Gentle beach with soft sand and calm waves",
      "Accessible mountain retreat with quiet spaces",
      "Joyful village with gentle colours and soft sounds",
      "Reflective lakeside spot for quiet contemplation",
    ]);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsProcessing(true);
    setError(null);
    setResults([]);

    try {
      // Fake some results locally based on tone + query
      const baseResults: JourneyResult[] = [
        {
          name: "Lakeside Reflection Retreat",
          description:
            "A small cabin by a quiet lake, gentle walking paths, and low lighting for minimal sensory load.",
          rating: 4.7,
          price: 140,
          tags: ["lakeside", "calm", "low-sensory"],
          emotionalTone: "calm",
        },
        {
          name: "Forest Cabin Sanctuary",
          description:
            "Nestled in a gentle forest with clear paths, cosy interiors and quiet zones for reading and rest.",
          rating: 4.8,
          price: 160,
          tags: ["forest", "quiet", "retreat"],
          emotionalTone: "reflective",
        },
        {
          name: "Joyful Coastal Village Stay",
          description:
            "Soft pastel houses, friendly local cafes, and calm beaches for light-hearted days.",
          rating: 4.6,
          price: 130,
          tags: ["coastal", "village", "joyful"],
          emotionalTone: "joyful",
        },
        {
          name: "Structured City Sanctuary Hotel",
          description:
            "Predictable layout, clear signage, and quiet floors designed for reduced overwhelm.",
          rating: 4.5,
          price: 120,
          tags: ["city", "structured", "supportive"],
          emotionalTone: "cautious",
        },
      ];

      const q = query.toLowerCase();

      const filtered = baseResults.filter(
        (r) =>
          r.emotionalTone === emotionalTone ||
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q)),
      );

      // Gentle delay to feel like real processing
      await new Promise((resolve) => setTimeout(resolve, 800));

      setResults(filtered.length ? filtered : baseResults.slice(0, 2));
    } catch {
      setError(
        "Your journey request couldn’t be understood gently. Try slightly simpler wording.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setError(null);
  };

  const handleExampleSelect = (example: string) => {
    setQuery(example);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <CalmSection
      title="Describe Your Gentle Journey"
      subtitle="Use natural language instead of filters."
    >
      <div className="max-w-3xl mx-auto p-4">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="mb-4 text-center">
            <GentleTitle level={1}>Describe Your Gentle Journey</GentleTitle>
            <p className="text-resonance-600 mt-2">
              Just write what you need. We’ll try to match the feeling, not just
              the destination.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ResonanceIndicator size="small" showValue />
            <span className="text-xs text-resonance-500">
              Resonance level: {Math.round(numericResonance * 100)}%
            </span>
          </div>
        </div>

        {/* Natural language input */}
        <div className="w-full mb-6">
          <div className="relative">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value.slice(0, 300))}
              onKeyDown={handleKeyDown}
              placeholder={`Example: "A quiet beach with soft sand and gentle waves"\nPress Enter to search, Shift+Enter for new line.`}
              className="w-full min-h-[150px] p-4 pr-14 text-base border border-calm-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all resize-none"
              aria-label="Describe your journey in natural language"
              style={{ lineHeight: 1.6 }}
            />
            <button
              type="button"
              onClick={handleSearch}
              disabled={isProcessing || !query.trim()}
              className={`absolute right-3 bottom-3 p-2 rounded-full transition-colors ${
                isProcessing || !query.trim()
                  ? "bg-calm-200 text-calm-500"
                  : "bg-resonance-500 text-white hover:bg-resonance-600"
              }`}
              aria-label="Search"
            >
              <FiSend className="text-lg" />
            </button>
          </div>
          <div
            className={`text-xs mt-1 text-right ${
              query.length > 260
                ? "text-compassion-500"
                : "text-resonance-500"
            }`}
          >
            {query.length}/300
          </div>
        </div>

        {/* Emotional tone selector */}
        <div className="mb-6 w-full">
          <p className="text-resonance-700 mb-2 text-center">
            What feeling should your journey have?
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {([
              { value: "calm", label: "Calm" },
              { value: "joyful", label: "Joyful" },
              { value: "reflective", label: "Reflective" },
              { value: "cautious", label: "Cautious" },
            ] satisfies { value: EmotionalTone; label: string }[]).map(
              (tone) => (
                <button
                  key={tone.value}
                  type="button"
                  onClick={() => setEmotionalTone(tone.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    emotionalTone === tone.value
                      ? "bg-resonance-500 text-white shadow-gentle"
                      : "bg-calm-200 text-resonance-700 hover:bg-calm-300"
                  }`}
                >
                  {tone.label}
                </button>
              ),
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <button
            type="button"
            onClick={loadExampleQueries}
            className="px-4 py-2 bg-calm-200 text-resonance-700 rounded-lg hover:bg-calm-300 transition-colors flex items-center text-sm"
          >
            <FaRegLightbulb className="mr-2" />
            Show examples
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 bg-calm-200 text-resonance-700 rounded-lg hover:bg-calm-300 transition-colors text-sm"
          >
            Clear gently
          </button>
        </div>

        {/* Example queries */}
        {exampleQueries.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-gentle text-resonance-800 mb-3 text-center">
              Gentle inspiration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {exampleQueries.map((example, idx) => (
                <EmotionalCard key={idx}>
                  <button
                    type="button"
                    onClick={() => handleExampleSelect(example)}
                    className="w-full text-left flex items-start gap-3 text-sm text-resonance-700 hover:text-resonance-900"
                  >
                    <FaRegLightbulb className="mt-0.5 flex-shrink-0 text-resonance-500" />
                    <span>{example}</span>
                  </button>
                </EmotionalCard>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {results.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-gentle text-resonance-800 mb-4">
              Journeys matching your description
            </h2>
            <div className="space-y-5">
              {results.map((result, idx) => (
                <EmotionalCard key={idx}>
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h3 className="text-lg font-gentle text-resonance-800">
                          {result.name}
                        </h3>
                        <div className="flex items-center mt-1 text-sm">
                          <div className="flex mr-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span
                                key={i}
                                className={
                                  i < Math.round(result.rating)
                                    ? "text-gold-500"
                                    : "text-calm-300"
                                }
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-resonance-600">
                            {result.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                      <div className="bg-calm-100 text-resonance-700 px-3 py-1 rounded-full text-xs whitespace-nowrap">
                        {result.price ? `£${result.price}/night` : "Price on request"}
                      </div>
                    </div>

                    <p className="text-sm text-resonance-700">
                      {result.description}
                    </p>

                    {result.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-calm-200 mt-2">
                        {result.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="bg-calm-100 text-resonance-700 px-3 py-1 rounded-full text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3 mt-3">
                      <button
                        type="button"
                        className="px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors text-sm"
                      >
                        View details
                      </button>
                      <button
                        type="button"
                        className="px-4 py-2 bg-calm-200 text-resonance-700 rounded-lg hover:bg-calm-300 transition-colors flex items-center text-sm"
                      >
                        <FiHeart className="mr-2" />
                        Save for later
                      </button>
                    </div>
                  </div>
                </EmotionalCard>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!isProcessing && results.length === 0 && query.length === 0 && (
          <div className="text-center py-10 border border-calm-200 rounded-xl bg-calm-50">
            <div className="bg-resonance-100 text-resonance-700 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
              <FaRegLightbulb className="text-xl" />
            </div>
            <h3 className="text-lg font-gentle text-resonance-800 mb-2">
              Describe your ideal journey
            </h3>
            <p className="text-sm text-resonance-600 max-w-md mx-auto">
              Start with one simple sentence about how you want the trip to
              feel. We’ll handle the rest on the filters side.
            </p>
            <button
              type="button"
              onClick={loadExampleQueries}
              className="mt-5 px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors flex items-center text-sm mx-auto"
            >
              <FaRegLightbulb className="mr-2" />
              Show me examples
            </button>
          </div>
        )}

        {/* Processing state */}
        {isProcessing && (
          <div className="flex flex-col items-center justify-center py-10">
            <DogsBodLoaderAny
              message="Sculpting your gentle journey..."
              emotionalState={emotionalTone}
              cognitiveLoad={currentLoad}
              size="large"
            />
            <p className="mt-3 text-sm text-resonance-600 text-center">
              Taking a moment to line things up with your {emotionalTone} mood…
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 bg-compassion-100 p-4 rounded-lg text-sm">
            <p className="text-compassion-700">{error}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              <button
                type="button"
                onClick={() => setError(null)}
                className="px-4 py-2 bg-calm-200 text-resonance-700 rounded-lg hover:bg-calm-300 transition-colors text-sm"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={loadExampleQueries}
                className="px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors text-sm"
              >
                Show examples
              </button>
            </div>
          </div>
        )}
      </div>
    </CalmSection>
  );
}
