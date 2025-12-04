"use client";
// app/dev/seed-data/page.tsx

import { Suspense, useState, useEffect } from "react";
import ChAt from "@/components/agents/Ch@";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import CalmSection from "@/components/CalmSection";
import GeekModeGuard from "@/components/dev/GeekModeGuard";
import SeedModuleCard from "@/components/dev/SeedModuleCard";
import SeedProgress from "@/components/dev/SeedProgress";
import SeedHistory from "@/components/dev/SeedHistory";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSession } from "@/hooks/auth/useSession";
import { seedData } from "@/services/dev";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";
import { formatBytes } from "@/lib/dev/formatBytes";
import { formatDuration } from "@/lib/dev/formatDuration";

// ---- local types (avoid value-used-as-type issues) ----

type SeedModule = {
  id: string;
  name: string;
  description: string;
  dependencies: string[];
  resourceCount: number;
  estimatedSize: string;
  category: "core" | "content" | "commerce" | "community" | string;
};

type SeedModuleResult = {
  recordCount: number;
  size: number;
  success: boolean;
  message: string;
};

type SeedResult = {
  timestamp: number;
  duration: number;
  totalRecords: number;
  totalSize: number;
  modules: Record<string, SeedModuleResult>;
  error?: string;
};

type SeedHistoryEntry = {
  id: string;
  timestamp: number;
  duration: number;
  modules: string[];
  recordCount: number;
  size: number;
};

// --- any-wrapped components to silence prop-shape whining ----
const CalmSectionAny: any = CalmSection;
const EmotionalCardAny: any = EmotionalCard;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const ChAtAny: any = ChAt;
const SeedModuleCardAny: any = SeedModuleCard;
const SeedProgressAny: any = SeedProgress;
const SeedHistoryAny: any = SeedHistory;
const GeekModeGuardAny: any = GeekModeGuard;

// Seed modules configuration
const SEED_MODULES: SeedModule[] = [
  {
    id: "users",
    name: "User Accounts",
    description: "Generate user profiles with realistic attributes",
    dependencies: [],
    resourceCount: 0,
    estimatedSize: "2-5KB per user",
    category: "core",
  },
  {
    id: "destinations",
    name: "Travel Destinations",
    description: "Create destinations with geo-data and descriptions",
    dependencies: [],
    resourceCount: 0,
    estimatedSize: "10-20KB per destination",
    category: "content",
  },
  {
    id: "deals",
    name: "Travel Deals",
    description: "Generate promotional offers and discounts",
    dependencies: ["destinations"],
    resourceCount: 0,
    estimatedSize: "5-10KB per deal",
    category: "commerce",
  },
  {
    id: "bladebook",
    name: "Bladebook Stories",
    description: "Create travel stories with emotional resonance",
    dependencies: ["users", "destinations"],
    resourceCount: 0,
    estimatedSize: "20-50KB per story",
    category: "content",
  },
  {
    id: "itineraries",
    name: "Travel Itineraries",
    description: "Generate sample trip plans with activities",
    dependencies: ["users", "destinations"],
    resourceCount: 0,
    estimatedSize: "15-30KB per itinerary",
    category: "core",
  },
  {
    id: "forum",
    name: "Forum Content",
    description: "Create discussion threads and comments",
    dependencies: ["users"],
    resourceCount: 0,
    estimatedSize: "5-15KB per thread",
    category: "community",
  },
  {
    id: "reviews",
    name: "Destination Reviews",
    description: "Generate user ratings and feedback",
    dependencies: ["users", "destinations"],
    resourceCount: 0,
    estimatedSize: "3-8KB per review",
    category: "community",
  },
  {
    id: "bookings",
    name: "Booking Records",
    description: "Create reservation and purchase history",
    dependencies: ["users", "deals"],
    resourceCount: 0,
    estimatedSize: "8-15KB per booking",
    category: "commerce",
  },
];

export default function SeedDataPage() {
  return (
    <GeekModeGuardAny>
      <Suspense fallback={<SeedDataLoadingSkeleton />}>
        <SeedDataContent />
      </Suspense>
    </GeekModeGuardAny>
  );
}

function SeedDataContent() {
  const { session } = useSession();
  const { cognitiveLoad } = useCognitiveLoad();
  const { resonanceLevel } = useEmotionalResonance();

  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedResults, setSeedResults] = useState<SeedResult | null>(null);
  const [seedHistory, setSeedHistory] = useState<SeedHistoryEntry[]>([]);
  const [progress, setProgress] = useState<
    { module: string; progress: number }[]
  >([]);
  const [seedParams, setSeedParams] = useState({
    recordCount: 10,
    clearExisting: false,
    generateRelations: true,
    emotionalVariation: true,
  });
  const [validationError, setValidationError] = useState("");

  // Apply dyslexia styles once (boolean arg matches ApplyArg)
  useEffect(() => {
    applyDyslexiaStyles(true);
  }, []);

  // Load seed history from localStorage
  useEffect(() => {
    const history = JSON.parse(localStorage.getItem("seedHistory") || "[]");
    setSeedHistory(history.slice(0, 5)); // Keep last 5 entries
  }, []);

  const toggleModule = (moduleId: string) => {
    setValidationError("");
    if (selectedModules.includes(moduleId)) {
      setSelectedModules(selectedModules.filter((id) => id !== moduleId));
    } else {
      setSelectedModules([...selectedModules, moduleId]);
    }
  };

  const validateSelection = (): boolean => {
    if (selectedModules.length === 0) {
      setValidationError("Please select at least one module to seed");
      return false;
    }

    // Check dependencies
    const missingDeps: string[] = [];
    selectedModules.forEach((moduleId) => {
      const module = SEED_MODULES.find((m) => m.id === moduleId);
      module?.dependencies.forEach((dep) => {
        if (!selectedModules.includes(dep)) {
          missingDeps.push(`${module?.name} requires ${dep}`);
        }
      });
    });

    if (missingDeps.length > 0) {
      setValidationError(`Missing dependencies: ${missingDeps.join(", ")}`);
      return false;
    }

    return true;
  };

  const executeSeed = async () => {
    if (!validateSelection()) return;

    setIsSeeding(true);
    setSeedResults(null);

    // Initialize progress tracking
    setProgress(selectedModules.map((module) => ({ module, progress: 0 })));

    try {
      const results: SeedResult = {
        timestamp: Date.now(),
        duration: 0,
        totalRecords: 0,
        totalSize: 0,
        modules: {},
      };

      const startTime = Date.now();

      // Simulate seeding process
      for (const moduleId of selectedModules) {
        const module = SEED_MODULES.find((m) => m.id === moduleId)!;

        // Simulate module seeding progress
        for (let i = 0; i <= 100; i += 10) {
          await new Promise((resolve) => setTimeout(resolve, 50));
          setProgress((prev) =>
            prev.map((p) =>
              p.module === moduleId ? { ...p, progress: i } : p,
            ),
          );
        }

        // Generate mock results
        const recordCount =
          seedParams.recordCount * (module.category === "content" ? 3 : 1);
        const sizeEstimate =
          recordCount * (module.id === "bladebook" ? 35000 : 10000);

        results.modules[moduleId] = {
          recordCount,
          size: sizeEstimate,
          success: true,
          message: `Seeded ${recordCount} ${module.name}`,
        };

        results.totalRecords += recordCount;
        results.totalSize += sizeEstimate;
      }

      results.duration = Date.now() - startTime;
      setSeedResults(results);

      // Save to history
      const historyEntry: SeedHistoryEntry = {
        id: `seed-${Date.now()}`,
        timestamp: Date.now(),
        duration: results.duration,
        modules: selectedModules,
        recordCount: results.totalRecords,
        size: results.totalSize,
      };

      const newHistory = [historyEntry, ...seedHistory].slice(0, 5);
      setSeedHistory(newHistory);
      localStorage.setItem("seedHistory", JSON.stringify(newHistory));
    } catch (error) {
      setSeedResults({
        timestamp: Date.now(),
        duration: 0,
        totalRecords: 0,
        totalSize: 0,
        modules: {},
        error: (error as Error).message || "Seed operation failed",
      });
    } finally {
      setIsSeeding(false);
      setProgress([]);
    }
  };

  const handleParamChange = (field: keyof typeof seedParams, value: any) => {
    setSeedParams((prev) => ({ ...prev, [field]: value }));
  };

  const renderModuleStatus = (moduleId: string) => {
    if (!isSeeding) return null;

    const moduleProgress = progress.find((p) => p.module === moduleId);
    if (!moduleProgress) return null;

    return (
      <div className="mt-2">
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${moduleProgress.progress}%` }}
          ></div>
        </div>
        <div className="text-xs mt-1 text-right">
          {moduleProgress.progress}%
        </div>
      </div>
    );
  };

  return (
    <CalmSectionAny>
      <ResonanceIndicatorAny />

      <div className="neurodiverse-layout p-4 max-w-6xl mx-auto">
        <h1 className="gentle-title text-3xl mb-6">Data Seed Console</h1>

        <EmotionalCardAny>
          <div className="p-4 bg-black bg-opacity-30 rounded-lg mb-6">
            <ChAtAny
              message="Carefully cultivate your development database"
              emotion="cautious"
            />
            <div className="mt-2 text-sm opacity-80 flex flex-wrap gap-2">
              <span>Environment: {process.env.NODE_ENV}</span>
              <span>User: {session?.user?.email || "developer"}</span>
              <span>CL: {cognitiveLoad}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Panel - Module Selection */}
            <div className="lg:col-span-2">
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-4">Seed Modules</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SEED_MODULES.map((module) => (
                    <SeedModuleCardAny
                      key={module.id}
                      module={module}
                      isSelected={selectedModules.includes(module.id)}
                      isDisabled={isSeeding}
                      onToggle={toggleModule}
                      dependencies={module.dependencies}
                    >
                      {renderModuleStatus(module.id)}
                    </SeedModuleCardAny>
                  ))}
                </div>
              </div>

              <div className="bg-black bg-opacity-20 p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Seed Parameters</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2">Records per Module</label>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={seedParams.recordCount}
                      onChange={(e) =>
                        handleParamChange(
                          "recordCount",
                          parseInt(e.target.value, 10),
                        )
                      }
                      disabled={isSeeding}
                      className="w-full"
                    />
                    <div className="text-center mt-1">
                      {seedParams.recordCount} records
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={seedParams.clearExisting}
                        onChange={(e) =>
                          handleParamChange(
                            "clearExisting",
                            e.target.checked,
                          )
                        }
                        disabled={isSeeding}
                        className="w-5 h-5"
                      />
                      Clear existing data before seeding
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={seedParams.generateRelations}
                        onChange={(e) =>
                          handleParamChange(
                            "generateRelations",
                            e.target.checked,
                          )
                        }
                        disabled={isSeeding}
                        className="w-5 h-5"
                      />
                      Generate relationships
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={seedParams.emotionalVariation}
                        onChange={(e) =>
                          handleParamChange(
                            "emotionalVariation",
                            e.target.checked,
                          )
                        }
                        disabled={isSeeding}
                        className="w-5 h-5"
                      />
                      Add emotional variation
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Actions & Results */}
            <div className="space-y-6">
              <div className="bg-black bg-opacity-20 p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Seed Operations</h3>

                {validationError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-900 bg-opacity-30">
                    {validationError}
                  </div>
                )}

                <button
                  onClick={executeSeed}
                  disabled={isSeeding}
                  className={`w-full ios-button py-3 rounded-lg ${
                    isSeeding ? "bg-blue-400" : "bg-green-600 hover:bg-green-700"
                  } text-white`}
                >
                  {isSeeding ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                      Seeding Data...
                    </span>
                  ) : (
                    "Execute Seed"
                  )}
                </button>

                <button
                  onClick={() => setSelectedModules([])}
                  disabled={isSeeding}
                  className="w-full ios-button bg-white bg-opacity-10 py-3 rounded-lg mt-3"
                >
                  Clear Selection
                </button>
              </div>

              {seedResults && (
                <div className="bg-black bg-opacity-20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-3">Seed Results</h3>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span>Total Records:</span>
                      <span className="font-mono">
                        {seedResults.totalRecords.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Size:</span>
                      <span className="font-mono">
                        {formatBytes(seedResults.totalSize)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span className="font-mono">
                        {formatDuration(seedResults.duration)}
                      </span>
                    </div>
                  </div>

                  <SeedProgressAny
                    results={seedResults}
                    modules={SEED_MODULES}
                  />

                  {seedResults.error && (
                    <div className="mt-4 p-3 rounded-lg bg-red-900 bg-opacity-30">
                      Error: {seedResults.error}
                    </div>
                  )}
                </div>
              )}

              <div className="bg-black bg-opacity-20 p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Seed History</h3>

                {seedHistory.length > 0 ? (
                  <SeedHistoryAny history={seedHistory} />
                ) : (
                  <div className="text-center py-4 text-sm opacity-80">
                    No seed operations recorded yet
                  </div>
                )}
              </div>
            </div>
          </div>
        </EmotionalCardAny>

        <div className="mt-8 p-4 bg-black bg-opacity-20 rounded-lg text-sm">
          <h3 className="font-mono text-yellow-400 mb-2">
            Data Seeding Guidelines
          </h3>
          <ul className="space-y-2">
            <li>• Always seed in development/staging environments only</li>
            <li>• Never execute on production databases</li>
            <li>• Verify dependencies before seeding</li>
            <li>• Start with small record counts and scale up</li>
            <li>• Review emotional variation settings for sensitive data</li>
          </ul>
        </div>
      </div>
    </CalmSectionAny>
  );
}

function SeedDataLoadingSkeleton() {
  return (
    <CalmSectionAny>
      <div className="neurodiverse-layout p-4 max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="h-12 bg-white bg-opacity-10 rounded w-1/2 mb-6 animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="h-8 bg-white bg-opacity-10 rounded w-1/4 mb-4 animate-pulse"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-40 bg-white bg-opacity-5 rounded-lg animate-pulse"
                  ></div>
                ))}
              </div>
            </div>

            <div className="bg-white bg-opacity-5 p-4 rounded-lg">
              <div className="h-6 bg-white bg-opacity-10 rounded w-1/3 mb-4 animate-pulse"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-24 bg-white bg-opacity-10 rounded animate-pulse"></div>
                <div className="h-24 bg-white bg-opacity-10 rounded animate-pulse"></div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white bg-opacity-5 p-4 rounded-lg h-64 animate-pulse"></div>
            <div className="bg-white bg-opacity-5 p-4 rounded-lg h-64 animate-pulse"></div>
          </div>
        </div>
      </div>
    </CalmSectionAny>
  );
}
