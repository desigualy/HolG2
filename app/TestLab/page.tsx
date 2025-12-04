// app/TestLab/page.tsx
"use client";

import { useState, useEffect } from "react";
import GentleTitle from "@/components/ui/GentleTitle";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import VoiceStatus from "@/components/voice/VoiceStatus";
import HealMonitor from "@/components/He@l/HealMonitor";
import DogsBodLoader from "@/components/DogsBod-i/DogsBodLoader";
import useVoiceNav from "@/hooks/accessibility/useVoiceNav";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";
import CaptainFailSafeComponent from "@/components/agents/CaptainFailSafe";
import MissTrivComponent from "@/components/agents/MissTriv";

const CaptainFailSafe = CaptainFailSafeComponent as any;
const MissTriv = MissTrivComponent as any;

const TEST_MODULES = [
  { id: "voice-sim", name: "Voice Simulator", resonance: "calm" },
  { id: "resonance-test", name: "Resonance Calibration", resonance: "focused" },
  { id: "agent-echo", name: "Agent Echo Test", resonance: "curious" },
  { id: "soulprint-sync", name: "Soulprint Sync", resonance: "reflective" },
  { id: "fail-safe", name: "Fail-Safe Protocol", resonance: "reassured" },
];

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

const TestLabPage = () => {
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [testOutput, setTestOutput] = useState<string[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [safetyLock, setSafetyLock] = useState(true);
  const [testSoulprint] = useState<string>("linked");

  // Voice nav hook (current API: commands only – reserved for future use)
  const voiceNav = useVoiceNav();

  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional.resonanceLevel ?? 0;
  const updateResonance =
    (emotional.updateResonance as (value: any) => void) || (() => {});

  const cognitive = useCognitiveLoad() as any;
  const cognitiveLoad: number = cognitive.cognitiveLoad ?? 0;
  const reduceLoad =
    (cognitive.reduceLoad as (value: number) => void) || (() => {});

  const addLogEntry = (message: string) => {
    const timestamp = new Date().toISOString().split("T")[1].slice(0, 8);
    setTestOutput((prev) => [`[${timestamp}] ${message}`, ...prev.slice(0, 19)]);
  };

  useEffect(() => {
    // Apply dyslexia-friendly styles
    const cleanup = applyDyslexiaStyles(true);

    // Set initial resonance
    updateResonance("curious");

    // Reduce cognitive load for testing environment
    reduceLoad(0.6);

    // Initialize test log
    addLogEntry("TestLab initialized");
    addLogEntry(`Soulprint link: ${testSoulprint}`);
    addLogEntry(`Resonance baseline: ${resonanceLevel}`);

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runTest = (moduleId: string) => {
    if (safetyLock) {
      addLogEntry("Safety lock engaged - release to proceed");
      return;
    }

    setActiveModule(moduleId);
    setIsTesting(true);
    const module = TEST_MODULES.find((m) => m.id === moduleId);

    if (!module) {
      setIsTesting(false);
      return;
    }

    addLogEntry(`Starting ${module.name} test sequence`);

    // Simulate test operations
    setTimeout(() => {
      switch (moduleId) {
        case "voice-sim":
          addLogEntry("Ch@ voice channel: OPEN");
          addLogEntry("Voice modulation: STABLE");
          addLogEntry("Speech-to-text: 98.7% accuracy");
          break;

        case "resonance-test":
          addLogEntry("Oracle connection: ESTABLISHED");
          addLogEntry("Resonance frequency: 432Hz");
          addLogEntry("Emotional harmonics: IN SYNC");
          break;

        case "agent-echo":
          addLogEntry("Pinging agent network...");
          addLogEntry("Ch@: ONLINE (latency: 47ms)");
          addLogEntry("Ms Trav-Elle: ONLINE (latency: 82ms)");
          addLogEntry("Captain F@il-Safe: STANDBY");
          break;

        case "soulprint-sync":
          addLogEntry("Soulprint state: VERIFIED");
          addLogEntry("Continuity index: 0.998");
          addLogEntry("Temporal alignment: STABLE");
          break;

        case "fail-safe":
          addLogEntry("Triggering simulated failure...");
          addLogEntry("System entropy: 78%");
          addLogEntry("Captain F@il-Safe: ACTIVATED");
          addLogEntry("Session recovery: SUCCESSFUL");
          break;
      }

      addLogEntry(`${module.name} test: COMPLETED`);
      setIsTesting(false);
    }, 2000);
  };

  const handleSafetyToggle = () => {
    if (safetyLock) {
      addLogEntry("Safety lock: RELEASED - proceed with caution");
    } else {
      addLogEntry("Safety lock: ENGAGED - all tests suspended");
    }
    setSafetyLock(!safetyLock);
  };

  return (
    <CalmSection title="Pantheon Test Laboratory">
      <div className="max-w-6xl mx-auto pb-20">
        <HealMonitor />
        <DogsBodLoader />
        <CaptainFailSafe active={isTesting} />

        <div className="mb-8">
          <GentleTitle level={1} className="mb-4">
            Pantheon Test Laboratory
          </GentleTitle>
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <ResonanceIndicator />
            <VoiceStatus />
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800">
              Cognitive Load: {cognitiveLoad.toFixed(1)}/10
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
              Soulprint: {testSoulprint}
            </span>
          </div>

          <p className="mb-6 max-w-3xl">
            Secure testing environment for agent systems. All operations are
            monitored by Captain F@il-Safe and He@l emotional safeguards. Voice
            commands enabled for all test modules.
          </p>
        </div>

        {/* Safety Controls */}
        <EmotionalCard title="Safety Systems">
          <p className="text-sm text-gray-600 mb-4">
            Controls for the TestLab safety lock and Miss Triv guidance.
          </p>
          <div className="mb-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold mb-2">Safety Systems</h2>
                <p className={safetyLock ? "text-green-700" : "text-amber-700"}>
                  {safetyLock
                    ? "All test sequences locked - manual release required"
                    : "Testing enabled - proceed with caution"}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <MissTriv message="Safety protocols prevent accidental test activation" />
                <button
                  onClick={handleSafetyToggle}
                  className={`px-6 py-3 rounded-full font-medium transition-all ${
                    safetyLock
                      ? "bg-green-600 hover:bg-green-700 text-white"
                      : "bg-amber-500 hover:bg-amber-600 text-white"
                  }`}
                  disabled={isTesting}
                >
                  {safetyLock ? "Release Safety Lock" : "Engage Safety Lock"}
                </button>
              </div>
            </div>
          </div>
        </EmotionalCard>

        {/* Test Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {TEST_MODULES.map((module) => {
            const description =
              module.id === "voice-sim"
                ? "Voice interface diagnostics and calibration"
                : module.id === "resonance-test"
                ? "Emotional resonance pattern verification"
                : module.id === "agent-echo"
                ? "Agent network connectivity check"
                : module.id === "soulprint-sync"
                ? "Soulprint state continuity validation"
                : "Fail-safe protocol stress testing";

            return (
              <EmotionalCard key={module.id} title={module.name}>
                <p className="text-sm text-gray-600 mb-3">{description}</p>
                <div className="transition-all">
                  <div id={module.id} className="flex flex-col h-full">
                    <GentleTitle level={2} className="mb-3">
                      {module.name}
                    </GentleTitle>

                    <div className="flex-1 mb-4">
                      <p className="text-gray-700 mb-3">{description}</p>
                    </div>

                    <button
                      onClick={() => runTest(module.id)}
                      disabled={isTesting || safetyLock}
                      className={`px-4 py-2 rounded-full self-start transition-all ${
                        isTesting || safetyLock
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700 text-white"
                      }`}
                    >
                      {isTesting ? "Testing in Progress..." : "Run Test"}
                    </button>
                  </div>
                </div>
              </EmotionalCard>
            );
          })}
        </div>

        {/* Test Output Console */}
        <EmotionalCard title="Test Output Console">
          <p className="text-sm text-gray-600 mb-4">
            Live console of recent TestLab operations and diagnostics.
          </p>
          <div className="mb-10">
            <GentleTitle level={2} className="mb-4">
              Test Output Console
            </GentleTitle>

            <div className="bg-gray-900 text-green-400 font-mono rounded-lg p-4 max-h-96 overflow-y-auto">
              <div className="mb-2 text-sm text-gray-500">
                // SYSTEM STATUS:{" "}
                {safetyLock ? "SAFETY LOCK ENGAGED" : "TESTING ENABLED"} | AGENT
                NETWORK: STABLE
              </div>
              {testOutput.length === 0 ? (
                <div className="text-gray-600">
                  No test output yet. Run a test to begin...
                </div>
              ) : (
                testOutput.map((entry, index) => (
                  <div
                    key={index}
                    className="py-1 border-b border-gray-800 last:border-0"
                  >
                    {entry}
                  </div>
                ))
              )}
            </div>
          </div>
        </EmotionalCard>

        {/* Emotional Safety Protocol */}
        <EmotionalCard title="Emotional Safety Protocol">
          <p className="text-sm text-gray-600 mb-4">
            Overview of He@l, Captain F@il-Safe, and Oracle stabilization roles
            during testing.
          </p>
          <div>
            <GentleTitle level={2} className="mb-4">
              Emotional Safety Protocol
            </GentleTitle>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold mb-2">He@l Monitor</h3>
                <p>
                  Continuously analyzes emotional resonance patterns during
                  testing
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-semibold mb-2">Captain F@il-Safe</h3>
                <p>
                  Active during all test sequences - ready to restore session
                  stability
                </p>
              </div>

              <div className="p-4 bg-amber-50 rounded-lg">
                <h3 className="font-semibold mb-2">Oracle Stabilization</h3>
                <p>
                  Maintains resonance equilibrium throughout testing procedures
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <p className="text-sm">
                Last system check: {neurodiverseTime("full")} | Next
                maintenance: {neurodiverseTime("future")}
              </p>
            </div>
          </div>
        </EmotionalCard>
      </div>
    </CalmSection>
  );
};

export default TestLabPage;
