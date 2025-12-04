// app/Forum/group-trips/page.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { useTrollScan } from "@/hooks/useTrollScan";

import EmotionalCard from "@/components/ui/EmotionalCard";
import GentleTitle from "@/components/ui/GentleTitle";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import CalmSection from "@/components/ui/CalmSection";
import VoiceStatus from "@/components/voice/VoiceStatus";
import HealMonitor from "@/components/He@l/HealMonitor";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { cn } from "@/lib/utils";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";
import { getNeurodiverseTimings } from "@/utils/neurodiverseTime";
import { emotionalTruncate } from "@/utils/emotionalTruncate";

import type { EmotionalState } from "@/utils/time";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type GroupTripResonance = "calm" | "balanced" | "adventurous" | "mixed";

interface GroupTrip {
  id: string;
  title: string;
  destination: string;
  date: Date;
  duration: string;
  groupSize: number;
  currentParticipants: number;
  resonance: GroupTripResonance;
  description: string;
  tags: string[];
  accessibilityNotes?: string;
  emotionalNotes?: string;
  voicePrompt?: string;
  neurodiverseFriendly?: boolean;
}

interface FilterState {
  resonance: GroupTripResonance | "all";
  accessibility: "all" | "wheelchair" | "sensory" | "visual" | "hearing";
  neurodiverseFriendlyOnly: boolean;
  textQuery: string;
}

// -----------------------------------------------------------------------------
// Mock data - In production, this would come from routed services
// -----------------------------------------------------------------------------

const MOCK_TRIPS: GroupTrip[] = [
  {
    id: "gt1",
    title: "Sensory-Friendly Greek Islands Retreat",
    destination: "Naxos, Greece",
    date: new Date(Date.now() + 86400000 * 30), // 30 days from now
    duration: "7 days",
    groupSize: 12,
    currentParticipants: 8,
    resonance: "calm",
    description:
      "A gentle exploration of Naxos with quiet beaches, structured downtime, and sensory-aware accommodations.",
    tags: ["calm", "sensory-friendly", "beach", "group"],
    accessibilityNotes:
      "Step-free access to most areas, quiet dining spaces, and sensory tools available on request.",
    emotionalNotes:
      "Designed for travelers who need extra recovery time and predictability.",
    neurodiverseFriendly: true,
    voicePrompt: "Tell me about the sensory-friendly Naxos retreat group trip",
  },
  {
    id: "gt2",
    title: "Mindful Fjords Exploration",
    destination: "Bergen, Norway",
    date: new Date(Date.now() + 86400000 * 60),
    duration: "5 days",
    groupSize: 10,
    currentParticipants: 6,
    resonance: "balanced",
    description:
      "Slow-paced fjord cruises, short walks, and guided reflection sessions in quiet Nordic surroundings.",
    tags: ["balanced", "nature", "water", "reflection"],
    accessibilityNotes:
      "Short, optional hikes with alternative viewing points available.",
    emotionalNotes:
      "Balanced mix of gentle exploration and structured calm time.",
    neurodiverseFriendly: true,
    voicePrompt: "Show me mindful group trips in Norway",
  },
  {
    id: "gt3",
    title: "City Lights, Quiet Nights - Tokyo",
    destination: "Tokyo, Japan",
    date: new Date(Date.now() + 86400000 * 90),
    duration: "8 days",
    groupSize: 14,
    currentParticipants: 10,
    resonance: "mixed",
    description:
      "Curated city experiences with built-in quiet zones, decompression evenings, and sensory-informed planning.",
    tags: ["mixed", "city", "culture", "food"],
    accessibilityNotes:
      "Guided navigation through busy areas, with maintained escape routes and planned quiet breaks.",
    emotionalNotes:
      "For travelers who want stimulation but need active support to manage it.",
    neurodiverseFriendly: true,
    voicePrompt: "Group trips to Tokyo with quiet support",
  },
  {
    id: "gt4",
    title: "Adventurous Coastal Trails",
    destination: "Amalfi Coast, Italy",
    date: new Date(Date.now() + 86400000 * 45),
    duration: "6 days",
    groupSize: 10,
    currentParticipants: 9,
    resonance: "adventurous",
    description:
      "Guided hikes along coastal paths with safety support, optional boat segments, and recovery evenings.",
    tags: ["adventurous", "hiking", "coast", "group"],
    accessibilityNotes:
      "Some trails are demanding; clear pre-trip guidance and fitness checks provided.",
    emotionalNotes:
      "For travelers who want to stretch their comfort zones with a safety net.",
    neurodiverseFriendly: false,
    voicePrompt: "Find adventurous group hiking trips in Italy",
  },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getResonanceLabel = (resonance: GroupTripResonance): string => {
  switch (resonance) {
    case "calm":
      return "Calm & Restorative";
    case "balanced":
      return "Balanced Exploration";
    case "adventurous":
      return "Adventurous & Challenging";
    case "mixed":
      return "Mixed Energy";
    default:
      return "Unknown";
  }
};

const getResonanceColor = (resonance: GroupTripResonance): string => {
  switch (resonance) {
    case "calm":
      return "bg-emerald-50 border-emerald-200 text-emerald-800";
    case "balanced":
      return "bg-sky-50 border-sky-200 text-sky-800";
    case "adventurous":
      return "bg-amber-50 border-amber-200 text-amber-800";
    case "mixed":
      return "bg-violet-50 border-violet-200 text-violet-800";
    default:
      return "bg-slate-50 border-slate-200 text-slate-800";
  }
};

const getAccessibilityLabel = (
  accessibility: FilterState["accessibility"]
): string => {
  switch (accessibility) {
    case "all":
      return "All";
    case "wheelchair":
      return "Wheelchair-accessible focus";
    case "sensory":
      return "Sensory & overstimulation-aware";
    case "visual":
      return "Visual support";
    case "hearing":
      return "Hearing support";
    default:
      return "All";
  }
};

const getParticipantLabel = (current: number, max: number): string => {
  const remaining = max - current;
  if (remaining <= 0) return "Fully booked";
  if (remaining <= 2) return "Last spots";
  if (remaining <= 4) return "Filling fast";
  return "Spaces available";
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

const formatDescription = (description: string, emotionalState?: string) => {
  return emotionalTruncate(description, {
    maxLength: 160,
    emotionalState: emotionalState as EmotionalState,
  });
};

const getNeurodiverseTimingConfig = () =>
  getNeurodiverseTimings({
    baseDelay: 300,
    cognitiveLoad: 0.4,
    isSensitiveMode: true,
  });

const applyDyslexiaFriendlyStyles = () => {
  if (typeof window === "undefined") return;
  applyDyslexiaStyles();
};

const GroupTripCard: React.FC<{
  trip: GroupTrip;
  emotionalState?: string;
  onSelect: () => void;
}> = ({ trip, emotionalState, onSelect }) => {
  const fullness = trip.currentParticipants / trip.groupSize;
  const participantLabel = getParticipantLabel(
    trip.currentParticipants,
    trip.groupSize
  );

  return (
    <EmotionalCard
      tone={
        trip.resonance === "calm"
          ? "soothing"
          : trip.resonance === "adventurous"
          ? "energising"
          : "balanced"
      }
      className="mb-4 transition-transform hover:-translate-y-0.5"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold font-gentle">
              {trip.title}
            </h3>
            {trip.neurodiverseFriendly && (
              <Badge
                variant="outline"
                className="border-gentle-focus text-gentle-focus text-xs"
              >
                Neurodiverse-friendly
              </Badge>
            )}
          </div>
          <p className="text-sm text-soft-foreground">
            {trip.destination} • {formatDate(trip.date)} • {trip.duration}
          </p>
          <p className="text-sm text-soft-foreground">
            {formatDescription(trip.description, emotionalState)}
          </p>
          {trip.accessibilityNotes && (
            <p className="text-xs text-soft-foreground mt-1">
              <span className="font-semibold">Accessibility: </span>
              {trip.accessibilityNotes}
            </p>
          )}
          {trip.emotionalNotes && (
            <p className="text-xs text-soft-foreground mt-1">
              <span className="font-semibold">Emotional notes: </span>
              {trip.emotionalNotes}
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            {trip.tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-xs border-soft-divider"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="w-full md:w-56 flex flex-col items-stretch gap-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-soft-foreground">
              {trip.currentParticipants} / {trip.groupSize} participants
            </span>
            <span className="text-xs font-medium text-gentle-focus">
              {participantLabel}
            </span>
          </div>
          <div className="h-2 bg-soft-background rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                fullness >= 1
                  ? "bg-red-400"
                  : fullness >= 0.75
                  ? "bg-amber-400"
                  : "bg-emerald-400"
              )}
              style={{ width: `${Math.min(fullness * 100, 100)}%` }}
            />
          </div>
          <div className="mt-2 text-xs text-soft-foreground">
            Resonance: <span className="font-medium">{trip.resonance}</span>
          </div>
          <Button
            className="mt-2"
            variant="gentle"
            onClick={onSelect}
            aria-label={`View details for ${trip.title}`}
          >
            View Trip &amp; Join
          </Button>
        </div>
      </div>
    </EmotionalCard>
  );
};

// -----------------------------------------------------------------------------
// Main component
// -----------------------------------------------------------------------------

const GroupTripsForumPage = () => {
  const router = useRouter();
  const { resonanceLevel, emotionalState } =
    (useEmotionalResonance() as unknown as {
      resonanceLevel: number;
      emotionalState: string;
    }) || {};
  const { reduceLoad } = useCognitiveLoad();
  const { scanForTrolls, isScanning, trollAlerts } = useTrollScan();

  const [filters, setFilters] = useState<FilterState>({
    resonance: "all",
    accessibility: "all",
    neurodiverseFriendlyOnly: false,
    textQuery: "",
  });

  const [selectedTrip, setSelectedTrip] = useState<GroupTrip | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [joinMessage, setJoinMessage] = useState("");
  const [hasAppliedDyslexiaStyles, setHasAppliedDyslexiaStyles] =
    useState(false);

  // neurodiverse aware timers
  const timings = useMemo(() => getNeurodiverseTimingConfig(), []);

  useEffect(() => {
    if (!hasAppliedDyslexiaStyles) {
      applyDyslexiaFriendlyStyles();
      setHasAppliedDyslexiaStyles(true);
    }
  }, [hasAppliedDyslexiaStyles]);

  useEffect(() => {
    if (resonanceLevel > 0.8) {
      reduceLoad("forum-group-trips");
    }
  }, [resonanceLevel, reduceLoad]);

  const handleFilterChange = (field: keyof FilterState, value: any) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const filteredTrips = useMemo(() => {
    const { resonance, accessibility, neurodiverseFriendlyOnly, textQuery } =
      filters;

    return MOCK_TRIPS.filter((trip) => {
      if (resonance !== "all" && trip.resonance !== resonance) {
        return false;
      }

      if (neurodiverseFriendlyOnly && !trip.neurodiverseFriendly) {
        return false;
      }

      if (textQuery.trim()) {
        const lower = textQuery.toLowerCase();
        const matchesText =
          trip.title.toLowerCase().includes(lower) ||
          trip.destination.toLowerCase().includes(lower) ||
          trip.description.toLowerCase().includes(lower) ||
          trip.tags.some((tag) => tag.toLowerCase().includes(lower));

        if (!matchesText) return false;
      }

      // Accessibility placeholder logic
      if (accessibility !== "all") {
        const note =
          trip.accessibilityNotes?.toLowerCase() ||
          trip.tags.join(" ").toLowerCase();

        if (!note.includes(accessibility)) return false;
      }

      return true;
    });
  }, [filters]);

  const handleJoinTrip = async () => {
    if (!selectedTrip) return;

    setIsJoining(true);
    try {
      // In production, this would call a routed group trip service
      await new Promise((resolve) =>
        setTimeout(resolve, timings.actionDelay || 800)
      );
      setIsJoining(false);
      router.push(`/GroupTrips/new?fromForum=${selectedTrip.id}`);
    } catch {
      setIsJoining(false);
    }
  };

  const handleScanForTrolls = () => {
    scanForTrolls({
      context: "forum-group-trips",
      emotionalState: emotionalState || "curious",
      location: "ForumGroupTripsPage",
    });
  };

  return (
    <div className="min-h-screen bg-soft-page">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10">
        <div className="flex flex-col md:flex-row md:items-start gap-6 mb-8">
          <div className="flex-1">
            <GentleTitle className="mb-2">
              Group trips with emotional safety nets
            </GentleTitle>
            <p className="text-soft-foreground max-w-2xl">
              Join carefully curated group journeys where emotional safety,
              neurodiverse awareness, and practical accessibility are baked into
              the itinerary—not added as an afterthought.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <ResonanceIndicator
              resonanceLevel={resonanceLevel}
              label="Forum Resonance"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => router.push("/GroupTrips")}
            >
              View all group trips
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr,1fr] gap-8 items-start">
          {/* Main content */}
          <div>
            <CalmSection className="mb-6">
              <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
                <div className="flex flex-wrap gap-3 items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Resonance:</span>
                    <select
                      className="border border-soft-divider rounded-lg px-3 py-1.5 text-sm bg-soft-background"
                      value={filters.resonance}
                      onChange={(e) =>
                        handleFilterChange(
                          "resonance",
                          e.target.value as FilterState["resonance"]
                        )
                      }
                    >
                      <option value="all">All</option>
                      <option value="calm">Calm</option>
                      <option value="balanced">Balanced</option>
                      <option value="adventurous">Adventurous</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Accessibility:</span>
                    <select
                      className="border border-soft-divider rounded-lg px-3 py-1.5 text-sm bg-soft-background"
                      value={filters.accessibility}
                      onChange={(e) =>
                        handleFilterChange(
                          "accessibility",
                          e.target.value as FilterState["accessibility"]
                        )
                      }
                    >
                      <option value="all">All</option>
                      <option value="wheelchair">Wheelchair</option>
                      <option value="sensory">Sensory</option>
                      <option value="visual">Visual</option>
                      <option value="hearing">Hearing</option>
                    </select>
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={filters.neurodiverseFriendlyOnly}
                      onChange={(e) =>
                        handleFilterChange(
                          "neurodiverseFriendlyOnly",
                          e.target.checked
                        )
                      }
                    />
                    <span>Neurodiverse-friendly only</span>
                  </label>
                </div>
                <div className="w-full sm:w-64">
                  <Input
                    placeholder="Search trips by destination, vibe, or tag..."
                    value={filters.textQuery}
                    onChange={(e) =>
                      handleFilterChange("textQuery", e.target.value)
                    }
                  />
                </div>
              </div>
            </CalmSection>

            <div className="space-y-4">
              {filteredTrips.length === 0 ? (
                <EmotionalCard tone="soothing" className="p-6 text-center">
                  <p className="text-soft-foreground">
                    No group trips match those filters yet. Try easing the
                    filters or{" "}
                    <button
                      className="underline"
                      onClick={() => router.push("/GroupTrips/new")}
                    >
                      start a new group trip
                    </button>
                    .
                  </p>
                </EmotionalCard>
              ) : (
                filteredTrips.map((trip) => (
                  <GroupTripCard
                    key={trip.id}
                    trip={trip}
                    emotionalState={emotionalState}
                    onSelect={() => setSelectedTrip(trip)}
                  />
                ))
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <EmotionalCard tone="supportive" className="p-4">
              <h2 className="text-base font-semibold font-gentle mb-2">
                Emotional safety checks
              </h2>
              <p className="text-sm text-soft-foreground mb-3">
                Before you join any group trip, take a moment to check in with
                yourself. Your nervous system matters more than your itinerary.
              </p>
              <HealMonitor compact />
            </EmotionalCard>

            <EmotionalCard tone="balanced" className="p-4">
              <h2 className="text-base font-semibold font-gentle mb-2">
                Scan for trolls
              </h2>
              <p className="text-sm text-soft-foreground mb-3">
                Troll runs a quick pattern scan across recent group threads,
                looking for emotional red flags, exploitation attempts, or
                recurring bad actors.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleScanForTrolls}
                disabled={isScanning}
              >
                {isScanning ? "Scanning..." : "Run Troll Scan"}
              </Button>
              {trollAlerts?.length ? (
                <ul className="mt-3 space-y-1 text-xs text-soft-foreground">
                  {trollAlerts.map((alert) => (
                    <li key={alert.id}>• {alert.message}</li>
                  ))}
                </ul>
              ) : null}
            </EmotionalCard>

            <DogsBodLoader />

            <EmotionalCard tone="informative" className="p-4">
              <h2 className="text-base font-semibold font-gentle mb-2">
                Share your own group idea
              </h2>
              <p className="text-sm text-soft-foreground mb-3">
                Got a route or retreat in mind that would feel safer or more
                supportive than the usual chaos? Start sketching it here.
              </p>
              <div className="space-y-2">
                <Input placeholder="Working title for your trip..." />
                <Textarea
                  rows={3}
                  placeholder="Describe the emotional vibe, accessibility support, and who this trip is really for..."
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    router.push("/GroupTrips/new?source=forum-quick-idea")
                  }
                >
                  Open full group trip creator
                </Button>
              </div>
            </EmotionalCard>
          </div>
        </div>

        <div className="mt-10">
          <CalmSection>
            <p className="text-xs text-soft-foreground">
              Group trips are emotionally powerful. The goal here is not just
              cheaper rooms—it’s safer nervous systems, clearer expectations,
              and fewer travel trauma stories.
            </p>
          </CalmSection>
        </div>
      </div>

      <VoiceStatus />
    </div>
  );
};

export default GroupTripsForumPage;
