// @ts-nocheck
"use client";
// app/Support/tickets/page.tsx

import type React from "react";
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
  FiSearch,
  FiMessageSquare,
  FiClock,
  FiAlertCircle,
  FiPlus,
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

// Loosen types for agents so TS doesn’t complain about custom props
const CaptainFailSafeAny = CaptainFailSafe as ComponentType<any>;
const MissTrivFallbackAny = MissTrivFallback as ComponentType<any>;
// Loosen CMatrix typing to avoid react-three-fiber prop constraints
const CMatrixAny = CMatrix as ComponentType<any>;

// -----------------------------------------------------------------------------
// Local helpers
// -----------------------------------------------------------------------------

async function neurodiverseTime(ms: number): Promise<void> {
  if (!Number.isFinite(ms) || ms < 0) return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}

// -----------------------------------------------------------------------------
// Local UI primitives (replacing "@/components/ui" + card)
// -----------------------------------------------------------------------------

type GentleTitleProps = {
  level?: "h1" | "h2" | "h3";
  children: ReactNode;
  className?: string;
};

function GentleTitle({ level = "h2", children, className }: GentleTitleProps) {
  const baseClass =
    level === "h1"
      ? "text-3xl md:text-4xl font-semibold text-resonance-900"
      : level === "h2"
      ? "text-2xl md:text-3xl font-semibold text-resonance-900"
      : "text-xl md:text-2xl font-semibold text-resonance-900";

  const Tag = level as keyof JSX.IntrinsicElements;

  return <Tag className={`${baseClass} ${className ?? ""}`}>{children}</Tag>;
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
  else if (emotion === "compassion") baseColor = "bg-compassion-50";
  else if (emotion === "trust") baseColor = "bg-calm-50";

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
// Ticket types
// -----------------------------------------------------------------------------

type TicketStatus = "open" | "pending" | "resolved" | "closed";
type TicketCategory =
  | "journey"
  | "booking"
  | "payment"
  | "technical"
  | "accessibility"
  | "emotional"
  | "other";
type UrgencyLevel = "gentle" | "moderate" | "significant" | "urgent";

type SupportTicket = {
  id: string;
  subject: string;
  status: TicketStatus;
  category: TicketCategory;
  urgency: UrgencyLevel;
  createdAt: string;
  updatedAt: string;
  lastResponse: string;
  responseCount: number;
  emotionalStateAtCreation: string;
  assignedTo?: string;
};

// -----------------------------------------------------------------------------
// Page component
// -----------------------------------------------------------------------------

export default function SupportTicketsPage() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Emotional and cognitive state
  const resonance = useEmotionalResonance() as any;
  const updateResonance =
    (resonance && resonance.updateResonance) || (() => {});
  const { cognitiveLoad } = useCognitiveLoad();

  // Soulprint continuity
  const { soulprint } = useSoulprintContinuity();

  // Miss Triv integration
  const { getTickets } = useMissTriv();

  // Tickets state
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    status: "all" as "all" | TicketStatus,
    urgency: "all" as "all" | UrgencyLevel,
    category: "all" as "all" | TicketCategory,
  });

  // Apply accessibility settings – ensure correct type for style
  const dyslexiaStyles: CSSProperties | undefined =
    (applyDyslexiaStyles(resonance?.accessibilityPreferences) as
      | CSSProperties
      | undefined) || undefined;

  // Load tickets
  const loadTickets = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call with gentle delay
      await neurodiverseTime(600);

      // Get tickets from Miss Triv
      const userTickets = await getTickets((soulprint?.id ?? "") as any);

      setTickets(userTickets);
      setIsLoading(false);
    } catch (err) {
      setError(
        "Your support history couldn't be retrieved gently. Please try again.",
      );
      updateResonance({
        entropy: Math.min((resonance?.entropy ?? 0.2) + 0.1, 0.7),
      });
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply filters and search
  useEffect(() => {
    let result = [...tickets];

    // Apply status filter
    if (filters.status !== "all") {
      result = result.filter((t) => t.status === filters.status);
    }

    // Apply urgency filter
    if (filters.urgency !== "all") {
      result = result.filter((t) => t.urgency === filters.urgency);
    }

    // Apply category filter
    if (filters.category !== "all") {
      result = result.filter((t) => t.category === filters.category);
    }

    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.subject.toLowerCase().includes(query) ||
          t.id.toLowerCase().includes(query),
      );
    }

    // Sort by urgency then by date
    result.sort((a, b) => {
      const urgencyOrder = ["urgent", "significant", "moderate", "gentle"];
      const aUrgency = urgencyOrder.indexOf(a.urgency);
      const bUrgency = urgencyOrder.indexOf(b.urgency);

      if (aUrgency !== bUrgency) return aUrgency - bUrgency;

      return (
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    });

    setFilteredTickets(result);
  }, [tickets, filters, searchQuery]);

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case "open":
        return "bg-resonance-500";
      case "pending":
        return "bg-cautious-500";
      case "resolved":
        return "bg-calm-500";
      case "closed":
        return "bg-resonance-300";
      default:
        return "bg-calm-200";
    }
  };

  const getUrgencyColor = (urgency: UrgencyLevel) => {
    switch (urgency) {
      case "urgent":
        return "bg-compassion-500";
      case "significant":
        return "bg-cautious-500";
      case "moderate":
        return "bg-resonance-500";
      case "gentle":
        return "bg-calm-500";
      default:
        return "bg-calm-200";
    }
  };

  const handleFilterChange = (
    filterType: keyof typeof filters,
    value: any,
  ) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }));
  };

  // Entropy safety net
  if ((resonance?.entropy ?? 0) > 0.85) {
    return (
      <CaptainFailSafeAny error="Ticket history complexity threshold exceeded">
        <MissTrivFallbackAny
          context="support-tickets"
          resonance={resonance}
          options={[
            {
              label: "Show only open tickets",
              action: () =>
                setFilters((prev) => ({
                  ...prev,
                  status: "open",
                })),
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
      <CartElleOverlay />

      {/* Health Monitor */}
      <HealMonitor />

      <div className="max-w-6xl mx-auto p-4" style={dyslexiaStyles}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <GentleTitle level="h1">Your Support Journey</GentleTitle>
            <p className="text-resonance-600 mt-1">
              Gentle history of your support requests
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ResonanceIndicator value={resonance?.stability ?? 0} />
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 mb-6">
          <button
            onClick={() => router.push("/support/new-ticket")}
            className="px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors flex items-center"
          >
            <FiPlus className="mr-2" />
            New Request
          </button>

          <div className="relative flex-1 max-w-md">
            <div className="relative">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your support history..."
                className="w-full p-3 pl-10 border border-calm-300 rounded-lg focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all"
                aria-label="Search tickets"
              />
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-resonance-500" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          {/* Status Filter */}
          <div>
            <label className="text-resonance-700 mr-2">Status:</label>
            <select
              value={filters.status}
              onChange={(e) =>
                handleFilterChange("status", e.target.value)
              }
              className="p-2 border border-calm-300 rounded-lg bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {/* Urgency Filter */}
          <div>
            <label className="text-resonance-700 mr-2">Urgency:</label>
            <select
              value={filters.urgency}
              onChange={(e) =>
                handleFilterChange("urgency", e.target.value)
              }
              className="p-2 border border-calm-300 rounded-lg bg-white"
            >
              <option value="all">All Urgencies</option>
              <option value="urgent">Urgent</option>
              <option value="significant">Significant</option>
              <option value="moderate">Moderate</option>
              <option value="gentle">Gentle</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="text-resonance-700 mr-2">Category:</label>
            <select
              value={filters.category}
              onChange={(e) =>
                handleFilterChange("category", e.target.value)
              }
              className="p-2 border border-calm-300 rounded-lg bg-white"
            >
              <option value="all">All Categories</option>
              <option value="journey">Journey Help</option>
              <option value="booking">Booking</option>
              <option value="payment">Payment</option>
              <option value="technical">Technical</option>
              <option value="accessibility">Accessibility</option>
              <option value="emotional">Emotional</option>
              <option value="other">Other</option>
            </select>
          </div>

          <button
            onClick={() =>
              setFilters({
                status: "all",
                urgency: "all",
                category: "all",
              })
            }
            className="px-3 py-2 bg-calm-200 text-resonance-700 rounded-lg hover:bg-calm-300 transition-colors text-sm"
          >
            Clear Filters
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-calm-50 p-4 rounded-lg border border-calm-200">
            <div className="text-2xl font-gentle text-resonance-800 mb-1">
              {tickets.length}
            </div>
            <div className="text-resonance-600">Total Requests</div>
          </div>

          <div className="bg-resonance-50 p-4 rounded-lg border border-resonance-200">
            <div className="text-2xl font-gentle text-resonance-800 mb-1">
              {tickets.filter((t) => t.status === "open").length}
            </div>
            <div className="text-resonance-600">Open Requests</div>
          </div>

          <div className="bg-cautious-50 p-4 rounded-lg border border-cautious-200">
            <div className="text-2xl font-gentle text-resonance-800 mb-1">
              {tickets.filter((t) => t.urgency === "urgent").length}
            </div>
            <div className="text-resonance-600">Urgent Needs</div>
          </div>

          <div className="bg-compassion-50 p-4 rounded-lg border border-compassion-200">
            <div className="text-2xl font-gentle text-resonance-800 mb-1">
              {tickets.filter((t) => t.category === "emotional").length}
            </div>
            <div className="text-resonance-600">Emotional Support</div>
          </div>
        </div>

        {/* Loading / error / empty states */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <DogsBodLoader />
          </div>
        ) : error ? (
          <div className="bg-compassion-100 p-4 rounded-lg text-center">
            <p className="text-compassion-700">{error}</p>
            <button
              onClick={loadTickets}
              className="mt-3 px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
            >
              Try Again Gently
            </button>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="text-center py-10 bg-calm-50 rounded-xl">
            <div className="bg-resonance-100 text-resonance-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiMessageSquare className="text-2xl" />
            </div>
            <h3 className="text-xl font-gentle text-resonance-800 mb-2">
              No Support Requests Found
            </h3>
            <p className="text-resonance-600 max-w-md mx-auto mb-6">
              {filters.status !== "all" ||
              filters.urgency !== "all" ||
              filters.category !== "all"
                ? "No tickets match your current filters. Try clearing filters."
                : "You haven't created any support requests yet. Start one when you need gentle assistance."}
            </p>
            <button
              onClick={() => router.push("/support/new-ticket")}
              className="px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
            >
              Create New Request
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Cognitive load notice */}
            {cognitiveLoad > 0.5 && (
              <div className="bg-calm-100 p-3 rounded-lg border border-calm-300">
                <p className="text-resonance-700">
                  Showing {filteredTickets.length} requests. If this feels like
                  a lot, you can focus on a smaller set using the filters
                  above.
                </p>
              </div>
            )}

            {/* Tickets list */}
            <div className="grid grid-cols-1 gap-4">
              {filteredTickets.map((ticket) => (
                <EmotionalCard
                  key={ticket.id}
                  emotion={
                    ticket.category === "emotional" ? "compassion" : "trust"
                  }
                  intensity={resonance?.intensity ?? 0.5}
                  className="hover:shadow-gentle transition-all cursor-pointer"
                  onClick={() =>
                    router.push(`/support/tickets/${ticket.id}`)
                  }
                >
                  <div className="flex flex-col md:flex-row md:items-center">
                    {/* Ticket Info */}
                    <div className="flex-1">
                      <div className="flex items-start mb-2">
                        <div
                          className={`w-3 h-3 rounded-full mt-1.5 mr-3 ${getStatusColor(
                            ticket.status,
                          )}`}
                        ></div>
                        <div>
                          <h3 className="text-lg font-gentle text-resonance-800">
                            {ticket.subject}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                ticket.urgency === "urgent"
                                  ? "bg-compassion-100 text-compassion-700"
                                  : ticket.urgency === "significant"
                                  ? "bg-cautious-100 text-cautious-700"
                                  : ticket.urgency === "moderate"
                                  ? "bg-resonance-100 text-resonance-700"
                                  : "bg-calm-100 text-calm-700"
                              }`}
                            >
                              {ticket.urgency}
                            </span>
                            <span className="text-resonance-600 text-sm">
                              #{ticket.id.split("-")[0]}
                            </span>
                            <span className="text-resonance-600 text-sm">
                              {ticket.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="flex flex-col items-end mt-2 md:mt-0">
                      <div className="text-resonance-600 text-sm mb-1">
                        {new Date(ticket.updatedAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </div>
                      <div className="flex items-center text-resonance-600">
                        <FiMessageSquare className="mr-1" />
                        <span className="text-sm">
                          {ticket.responseCount} response
                          {ticket.responseCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status Bar */}
                  <div className="flex items-center mt-4 pt-3 border-t border-calm-200">
                    <div className="text-resonance-600 text-sm mr-3 flex items-center gap-1">
                      <FiClock className="text-xs" />
                      <span>
                        Status:
                        <span
                          className={`ml-1 px-2 py-1 rounded-full ${
                            ticket.status === "open"
                              ? "bg-resonance-100 text-resonance-700"
                              : ticket.status === "pending"
                              ? "bg-cautious-100 text-cautious-700"
                              : ticket.status === "resolved"
                              ? "bg-calm-100 text-calm-700"
                              : "bg-resonance-300 text-resonance-700"
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </span>
                    </div>

                    {ticket.assignedTo && (
                      <div className="text-resonance-600 text-sm flex items-center gap-1">
                        <FiAlertCircle className="text-xs" />
                        <span>Assisted by: {ticket.assignedTo}</span>
                      </div>
                    )}
                  </div>
                </EmotionalCard>
              ))}
            </div>
          </div>
        )}

        {/* Extra error state (non-blocking) */}
        {error && !isLoading && (
          <div className="mt-6 bg-compassion-100 p-4 rounded-lg">
            <p className="text-compassion-700">{error}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              <button
                onClick={() => setError(null)}
                className="px-4 py-2 bg-calm-200 text-resonance-700 rounded-lg hover:bg-calm-300 transition-colors"
              >
                Dismiss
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
      </div>
    </CalmSection>
  );
}
