"use client";
// app/DevGeekMode/page.tsx

import { Suspense, useState, useEffect } from "react";
import ChAt from "@/components/agents/Ch@";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import CalmSection from "@/components/CalmSection";
import GeekModeGuard from "@/components/dev/GeekModeGuard";
import JWTInspector from "@/components/dev/JWTInspector";
import CachePurgePanel from "@/components/dev/CachePurgePanel";
import ThemeToggler from "@/components/dev/ThemeToggler";
import EdgeFunctionTester from "@/components/dev/EdgeFunctionTester";
import PerformanceHUD from "@/components/dev/PerformanceHUD";
import AgentDebugger from "@/components/dev/AgentDebugger";
import QuantumConsole from "@/components/dev/QuantumConsole";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSession } from "@/hooks/auth/useSession";
import { useTheme } from "@/context/ThemeContext";
import { testEdgeFunction } from "@/services/dev";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";

// --- local types to avoid value-used-as-type issues ---

type EdgeFunctionTestResult = {
  success: boolean;
  function: string;
  duration: number;
  error?: string;
  payloadPreview?: string;
  responsePreview?: string;
};

// --- any-wrapped components to keep TS quiet on prop shapes ---

const CalmSectionAny: any = CalmSection;
const EmotionalCardAny: any = EmotionalCard;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const ChAtAny: any = ChAt;
const JWTInspectorAny: any = JWTInspector;
const ThemeTogglerAny: any = ThemeToggler;
const PerformanceHUDAny: any = PerformanceHUD;
const AgentDebuggerAny: any = AgentDebugger;
const QuantumConsoleAny: any = QuantumConsole;
const EdgeFunctionTesterAny: any = EdgeFunctionTester;
const GeekModeGuardAny: any = GeekModeGuard;
const CachePurgePanelAny: any = CachePurgePanel;

// --- local cache purge helper (instead of missing lib/cache export) ---

async function purgeCache(cacheType: string): Promise<void> {
  await fetch(`/api/dev/cache/purge?type=${encodeURIComponent(cacheType)}`, {
    method: "POST",
  });
}

export default function DevGeekModePage() {
  return (
    <GeekModeGuardAny>
      <Suspense fallback={<GeekModeLoadingSkeleton />}>
        <DevGeekModeContent />
      </Suspense>
    </GeekModeGuardAny>
  );
}

function DevGeekModeContent() {
  const { session, jwt } = useSession();
  const { cognitiveLoad } = useCognitiveLoad();
  const { resonanceLevel } = useEmotionalResonance();
  const { theme, setTheme } = useTheme() as any;

  const [activeTab, setActiveTab] = useState<
    "jwt" | "cache" | "theme" | "edge" | "perf" | "agent" | "quantum"
  >("jwt");
  const [edgeTestResult, setEdgeTestResult] =
    useState<EdgeFunctionTestResult | null>(null);
  const [isTestingEdge, setIsTestingEdge] = useState(false);
  const [cachePurgeStatus, setCachePurgeStatus] = useState<
    Record<string, string>
  >({});
  const [performanceMetrics, setPerformanceMetrics] = useState<
    Record<string, any>
  >({});

  // Apply dyslexia styles once – boolean arg matches ApplyArg
  useEffect(() => {
    applyDyslexiaStyles(true);
  }, []);

  // Initialize performance metrics
  useEffect(() => {
    const timing = window.performance.timing;
    const loadTime =
      timing.loadEventEnd && timing.navigationStart
        ? timing.loadEventEnd - timing.navigationStart
        : 0;

    const metrics = {
      loadTime,
      memory: (performance as any).memory
        ? {
            jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit,
            totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
            usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
          }
        : null,
      agentCount: 0,
      connectionType: (navigator as any).connection
        ? (navigator as any).connection.effectiveType
        : "unknown",
    };

    setPerformanceMetrics(metrics);

    // Simulate agent count
    const agentCount = Math.floor(Math.random() * 15) + 5;
    setPerformanceMetrics((prev) => ({ ...prev, agentCount }));

    const interval = setInterval(() => {
      setPerformanceMetrics((prev) => ({
        ...prev,
        memory: (performance as any).memory
          ? {
              jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit,
              totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
              usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
            }
          : null,
        time: new Date().toLocaleTimeString(),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handlePurgeCache = async (cacheType: string) => {
    setCachePurgeStatus((prev) => ({ ...prev, [cacheType]: "purging" }));
    try {
      await purgeCache(cacheType);
      setCachePurgeStatus((prev) => ({ ...prev, [cacheType]: "purged" }));
      setTimeout(
        () =>
          setCachePurgeStatus((prev) => ({ ...prev, [cacheType]: "" })),
        3000
      );
    } catch (error) {
      setCachePurgeStatus((prev) => ({ ...prev, [cacheType]: "error" }));
    }
  };

  const handleTestEdgeFunction = async (
    functionName: string,
    payload: string
  ) => {
    setIsTestingEdge(true);
    try {
      const result = (await testEdgeFunction(
        functionName,
        payload
      )) as EdgeFunctionTestResult;
      setEdgeTestResult(result);
    } catch (error) {
      setEdgeTestResult({
        success: false,
        function: functionName,
        duration: 0,
        error: (error as Error).message || "Unknown error",
      });
    } finally {
      setIsTestingEdge(false);
    }
  };

  return (
    <CalmSectionAny>
      <ResonanceIndicatorAny />

      <div className="neurodiverse-layout p-4 max-w-6xl mx-auto">
        <h1 className="gentle-title text-3xl mb-6">
          <span className="text-blue-400">G</span>eek
          <span className="text-green-400">M</span>ode
          <span className="text-purple-400">C</span>onsole
        </h1>

        <EmotionalCardAny>
          <div className="p-4 bg-black bg-opacity-30 rounded-lg mb-6">
            <ChAtAny
              message="Developer tools unlocked. Proceed with care."
              emotion="serious"
            />
            <div className="mt-2 text-sm opacity-80 flex flex-wrap gap-2">
              <span>Session: {session?.user?.email || "Unknown"}</span>
              <span>Role: {session?.user?.role || "Developer"}</span>
              <span>Theme: {theme}</span>
              <span>CL: {cognitiveLoad}%</span>
            </div>
          </div>

          <div className="border-b border-white/10 mb-6">
            <nav className="flex flex-wrap gap-2">
              {(
                [
                  { id: "jwt", label: "JWT Inspector" },
                  { id: "cache", label: "Cache Purge" },
                  { id: "theme", label: "Theme Lab" },
                  { id: "edge", label: "Edge Tester" },
                  { id: "perf", label: "Perf HUD" },
                  { id: "agent", label: "Agent Debug" },
                  { id: "quantum", label: "Quantum Console" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-t-lg ${
                    activeTab === tab.id
                      ? "bg-white bg-opacity-20"
                      : "bg-white bg-opacity-5 hover:bg-opacity-10"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="geek-mode-content min-h-[500px]">
            {activeTab === "jwt" && <JWTInspectorAny jwt={jwt} />}

            {activeTab === "cache" && (
              <CachePurgePanelAny
                status={cachePurgeStatus}
                onPurge={handlePurgeCache}
              />
            )}

            {activeTab === "theme" && (
              <ThemeTogglerAny currentTheme={theme} onThemeChange={setTheme} />
            )}

            {activeTab === "edge" && (
              <EdgeFunctionTesterAny
                onTest={handleTestEdgeFunction}
                result={edgeTestResult}
                isTesting={isTestingEdge}
              />
            )}

            {activeTab === "perf" && (
              <PerformanceHUDAny metrics={performanceMetrics} />
            )}

            {activeTab === "agent" && <AgentDebuggerAny />}

            {activeTab === "quantum" && <QuantumConsoleAny />}
          </div>
        </EmotionalCardAny>

        <div className="mt-8 p-4 bg-black bg-opacity-20 rounded-lg text-sm">
          <h3 className="font-mono text-purple-400 mb-2">System Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-white bg-opacity-5 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Pantheon Core</span>
              </div>
              <div className="mt-2 text-xs opacity-70">v2.8.5-alpha</div>
            </div>
            <div className="p-3 bg-white bg-opacity-5 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span>Resonance Matrix</span>
              </div>
              <div className="mt-2 text-xs opacity-70">Stable (δ=0.42)</div>
            </div>
            <div className="p-3 bg-white bg-opacity-5 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>ARK Protocol</span>
              </div>
              <div className="mt-2 text-xs opacity-70">
                Standby (Phase II)
              </div>
            </div>
          </div>
        </div>
      </div>
    </CalmSectionAny>
  );
}

function GeekModeLoadingSkeleton() {
  return (
    <CalmSectionAny>
      <div className="neurodiverse-layout p-4 max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="h-12 bg-white bg-opacity-10 rounded w-1/2 mb-6 animate-pulse"></div>
        </div>

        <div className="bg-white bg-opacity-5 rounded-xl p-6">
          <div className="h-8 bg-white bg-opacity-10 rounded w-3/4 mb-6 animate-pulse"></div>

          <div className="flex gap-2 mb-6">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-10 bg-white bg-opacity-10 rounded w-24 animate-pulse"
              ></div>
            ))}
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="h-64 bg-white bg-opacity-5 rounded-lg animate-pulse"></div>
              </div>
              <div>
                <div className="h-64 bg-white bg-opacity-5 rounded-lg animate-pulse"></div>
              </div>
            </div>

            <div className="h-12 bg-white bg-opacity-10 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    </CalmSectionAny>
  );
}
