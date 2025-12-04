"use client";
// app/Reviews/page.tsx

import { useState, useEffect } from "react";

import GentleTitle from "@/components/ui/GentleTitle";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";

import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";

// Relax DogsBodLoader typing so we can pass message/emotionalState without TS complaints
const DogsBodLoaderAny = DogsBodLoader as any;

type Review = {
  id: string;
  destination: string;
  author: string;
  rating: number;
  emotionalWeight: "calm" | "joyful" | "reflective" | "cautious";
  content: string;
  date: string;
  helpfulCount: number;
};

type FilterKey = "all" | "calm" | "joyful" | "reflective";

export default function ReviewsPage() {
  const { resonanceLevel } = useEmotionalResonance();
  const { currentLoad } = useCognitiveLoad();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<"recent" | "rating" | "helpful">("recent");
  const [error, setError] = useState<string | null>(null);

  // Load reviews (mocked for now – wire to API later)
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setIsLoading(true);

        await new Promise((resolve) => setTimeout(resolve, 800));

        const mockReviews: Review[] = [
          {
            id: "rev1",
            destination: "Serene Lakeside Cabin",
            author: "Calm Traveler",
            rating: 4.8,
            emotionalWeight: "calm",
            content:
              "The gentle lapping of the water against the shore was the perfect soundtrack to our stay. Minimal sensory input, maximum peace.",
            date: "2023-10-15",
            helpfulCount: 42,
          },
          {
            id: "rev2",
            destination: "Mountain Vista Retreat",
            author: "Reflective Soul",
            rating: 4.5,
            emotionalWeight: "reflective",
            content:
              "Watching the sunrise over the peaks each morning gave me space to think without pressure. The staff understood my need for quiet contemplation.",
            date: "2023-09-22",
            helpfulCount: 31,
          },
          {
            id: "rev3",
            destination: "Joyful Coastal Village",
            author: "SunSeeker",
            rating: 4.9,
            emotionalWeight: "joyful",
            content:
              "Every detail was designed to uplift without overwhelming. Gentle colours, soft textures, and optional social interactions made this perfect.",
            date: "2023-11-03",
            helpfulCount: 67,
          },
          {
            id: "rev4",
            destination: "Forest Sanctuary",
            author: "NatureHealer",
            rating: 4.7,
            emotionalWeight: "calm",
            content:
              "As someone who gets overwhelmed easily, the sensory-controlled cabins were a revelation. You can adjust lighting, sound, and scent levels.",
            date: "2023-08-17",
            helpfulCount: 54,
          },
        ];

        setReviews(mockReviews);
        setIsLoading(false);
        setError(null);
      } catch {
        setError("Failed to load reviews. Please try again gently.");
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, []);

  // Filter + sort + cognitive-load limiting
  useEffect(() => {
    let result = [...reviews];

    if (filter !== "all") {
      result = result.filter((r) => r.emotionalWeight === filter);
    }

    if (sort === "recent") {
      result.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sort === "helpful") {
      result.sort((a, b) => b.helpfulCount - a.helpfulCount);
    }

    const maxReviews =
      currentLoad > 0.7 ? 3 : currentLoad > 0.5 ? 6 : reviews.length;
    setFilteredReviews(result.slice(0, maxReviews));
  }, [reviews, filter, sort, currentLoad]);

  const markHelpful = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              helpfulCount: r.helpfulCount + 1,
            }
          : r
      )
    );
  };

  return (
    <CalmSection
      title="Traveller Reflections"
      subtitle="Gentle insights from fellow journeyers"
    >
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <GentleTitle level={1}>Reviews & Reflections</GentleTitle>
            <p className="text-resonance-600 mt-1">
              Real experiences, tuned for calmer decision-making.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ResonanceIndicator size="small" showValue />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-full transition-colors ${
              filter === "all"
                ? "bg-resonance-500 text-white"
                : "bg-calm-200 text-resonance-700 hover:bg-calm-300"
            }`}
          >
            All Reflections
          </button>
          <button
            onClick={() => setFilter("calm")}
            className={`px-4 py-2 rounded-full transition-colors ${
              filter === "calm"
                ? "bg-calm-500 text-white"
                : "bg-calm-100 text-calm-700 hover:bg-calm-200"
            }`}
          >
            Calm Experiences
          </button>
          <button
            onClick={() => setFilter("joyful")}
            className={`px-4 py-2 rounded-full transition-colors ${
              filter === "joyful"
                ? "bg-joy-500 text-white"
                : "bg-joy-100 text-joy-700 hover:bg-joy-200"
            }`}
          >
            Joyful Moments
          </button>
          <button
            onClick={() => setFilter("reflective")}
            className={`px-4 py-2 rounded-full transition-colors ${
              filter === "reflective"
                ? "bg-reflective-500 text-white"
                : "bg-reflective-100 text-reflective-700 hover:bg-reflective-200"
            }`}
          >
            Reflective Spaces
          </button>
        </div>

        {/* Sorting */}
        <div className="mb-6 flex items-center gap-2">
          <span className="text-resonance-700">Sort by:</span>
          <select
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as "recent" | "rating" | "helpful")
            }
            className="p-2 border border-calm-300 rounded-lg bg-white"
          >
            <option value="recent">Most Recent</option>
            <option value="rating">Highest Rating</option>
            <option value="helpful">Most Helpful</option>
          </select>
        </div>

        {/* Loading / error / empty states */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <DogsBodLoaderAny
              message="Gathering reflections..."
              emotionalState="calm"
              cognitiveLoad={currentLoad}
            />
          </div>
        ) : error ? (
          <div className="bg-compassion-100 p-4 rounded-lg text-center">
            <p className="text-compassion-700">{error}</p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-resonance-600">
              No reflections match your current filter. Try adjusting the
              filters or reducing cognitive load.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {currentLoad > 0.5 && (
              <div className="bg-calm-100 p-3 rounded-lg border border-calm-300 mb-2">
                <p className="text-resonance-700">
                  Showing fewer reflections to keep things gentle.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredReviews.map((review, index) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  position={index + 1}
                  onMarkHelpful={markHelpful}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </CalmSection>
  );
}

interface ReviewCardProps {
  review: Review;
  position: number;
  onMarkHelpful: (id: string) => void;
}

function ReviewCard({ review, position, onMarkHelpful }: ReviewCardProps) {
  const ratingStars = [];
  for (let i = 1; i <= 5; i++) {
    ratingStars.push(
      <span
        key={i}
        className={i <= Math.round(review.rating) ? "text-gold-500" : "text-calm-300"}
      >
        ★
      </span>
    );
  }

  return (
    <EmotionalCard>
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-gentle text-resonance-800">
              {review.destination}
            </h3>
            <div className="flex items-center mt-1">
              <div className="flex mr-2">{ratingStars}</div>
              <span className="text-resonance-600 text-sm">
                {review.rating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="bg-calm-100 text-resonance-700 text-sm px-2 py-1 rounded">
            #{position}
          </div>
        </div>

        <p className="text-resonance-700">{review.content}</p>

        <div className="flex justify-between items-center mt-4 pt-3 border-t border-calm-200">
          <div>
            <p className="text-resonance-600 text-sm">By {review.author}</p>
            <p className="text-resonance-500 text-xs">
              {new Date(review.date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>

          <button
            onClick={() => onMarkHelpful(review.id)}
            className="flex items-center text-resonance-600 hover:text-resonance-800 group"
            aria-label={`Mark "${review.destination}" review as helpful`}
          >
            <span className="mr-1 group-hover:scale-110 transition-transform">
              👍
            </span>
            <span>{review.helpfulCount}</span>
          </button>
        </div>
      </div>
    </EmotionalCard>
  );
}
