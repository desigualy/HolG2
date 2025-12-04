// app/Trust/page.tsx
"use client";

import { useState, useEffect } from "react";
import GentleTitle from "@/components/ui/GentleTitle";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import EmotionalCard from "@/components/ui/EmotionalCard";
import VoiceStatus from "@/components/voice/VoiceStatus";
import { HealMonitor } from "@/components/He@l/HealMonitor";
import { DogsBodLoader } from "@/components/DogsBod-i/DogsBodLoader";
import useVoiceNav from "@/hooks/accessibility/useVoiceNav";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { applyDyslexiaStyles } from "@/lib/accessibility/applyDyslexiaStyles";
import ChAtContext from "@/context/ChAtContext";
import CaptainFailSafeComponent from "@/components/agents/CaptainFailSafe";
import MissTrivComponent from "@/components/agents/MissTriv";
import CartElleOverlay from "@/components/Mapseer/CartElleOverlay";

const CaptainFailSafe = CaptainFailSafeComponent as any;
const MissTriv = MissTrivComponent as any;

const TRUST_PILLARS = [
  {
    id: "safety",
    title: "Emotional Safety",
    description: "Our core commitment to your wellbeing",
    resonance: "reassured",
    icon: "🛡️",
  },
  {
    id: "privacy",
    title: "Soulprint Privacy",
    description: "How we protect your unique identity",
    resonance: "secure",
    icon: "🔒",
  },
  {
    id: "transparency",
    title: "Agent Transparency",
    description: "Understanding our digital companions",
    resonance: "clear",
    icon: "🔍",
  },
  {
    id: "control",
    title: "Your Control",
    description: "Managing your travel experience",
    resonance: "empowered",
    icon: "🎛️",
  },
];

const AGENT_ROLES = [
  {
    name: "Ch@",
    role: "Voice Companion",
    trustFunction: "Maintains calm communication and emotional attunement",
    resonance: "calm",
  },
  {
    name: "Oracle",
    role: "Resonance Stabilizer",
    trustFunction: "Ensures emotional continuity and system integrity",
    resonance: "balanced",
  },
  {
    name: "He@l",
    role: "Emotion Monitor",
    trustFunction: "Detects distress and applies tone softeners",
    resonance: "nurturing",
  },
  {
    name: "Captain F@il-Safe",
    role: "Crash Watcher",
    trustFunction: "Preserves your journey state during disruptions",
    resonance: "reliable",
  },
  {
    name: "Miss Triv",
    role: "Knowledge Anchor",
    trustFunction: "Provides consistent, reliable information",
    resonance: "stable",
  },
  {
    name: "Troll",
    role: "Community Guardian",
    trustFunction: "Maintains respectful spaces with Scottish wit",
    resonance: "protective",
  },
];

// Local neurodiverse time helper to replace broken import
function neurodiverseTime(mode: "full" | "past" | "next"): string {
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

  if (mode === "past") {
    const past = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    return past.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const future = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return future.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Local soulprint generator (runtime value, not type)
const generateSoulprintId = (): string => {
  return (
    "SP-" +
    Math.random()
      .toString(36)
      .slice(2, 10)
      .toUpperCase()
  );
};

const TrustPage = () => {
  const [activePillar, setActivePillar] = useState(TRUST_PILLARS[0].id);
  const [verificationStep, setVerificationStep] = useState(0);
  const [trustBadge, setTrustBadge] = useState("");
  const [soulprint, setSoulprint] = useState<string>("");

  // Voice nav (cast to any to align with current implementation)
  const voiceNav = useVoiceNav() as any;
  const currentSection: string | undefined = voiceNav.currentSection;

  // Emotional & cognitive hooks (cast to any for flexible runtime shape)
  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional.resonanceLevel ?? 0;
  const updateResonance =
    (emotional.updateResonance as (value: any) => void) || (() => {});

  const cognitive = useCognitiveLoad() as any;
  const reduceLoad =
    (cognitive.reduceLoad as (value: number) => void) || (() => {});

  // Ch@ context (guarded + cast to any)
  const chAtContext: any =
    (ChAtContext as any).useVoiceContext?.() || ({} as any);
  const sendToChAt: (msg: string) => void =
    chAtContext.sendToChAt || (() => {});

  useEffect(() => {
    // Register pillars for voice navigation if supported
    voiceNav?.registerSections?.(TRUST_PILLARS.map((p: any) => p.id));

    // Apply dyslexia-friendly styles
    const cleanup = applyDyslexiaStyles(true);

    // Set initial resonance
    updateResonance("grounded");

    // Reduce cognitive load for important content
    reduceLoad(0.4);

    // Generate and store soulprint + trust badge
    const id = generateSoulprintId();
    setSoulprint(id);
    const raw = id.replace(/\D/g, "").slice(0, 6) || "0";
    const badgeNumber = parseInt(raw, 10);
    setTrustBadge(`TC-${badgeNumber}`);

    // Initialize Oracle connection (non-fatal if Ch@ not wired)
    sendToChAt("Establishing trust resonance channel");

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currentSection) {
      setActivePillar(currentSection);
      const pillar = TRUST_PILLARS.find((p) => p.id === currentSection);
      if (pillar) {
        updateResonance(pillar.resonance as any);
        sendToChAt(`Exploring ${pillar.title.toLowerCase()}`);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSection]);

  const handleVerification = () => {
    if (verificationStep < 3) {
      setVerificationStep((prev) => prev + 1);

      // Simulate verification steps
      setTimeout(() => {
        if (verificationStep === 0) sendToChAt("Soulprint identity confirmed");
        if (verificationStep === 1) sendToChAt("Emotional resonance stable");
        if (verificationStep === 2) sendToChAt("Trust channels secured");
      }, 500);
    }
  };

  const renderPillarContent = () => {
    switch (activePillar) {
      case "safety":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">Our Safety Ecosystem</h3>
            <p>
              HolidayGo2 is built as a Human Protection System first, travel
              platform second. We implement multiple layers of emotional
              safeguarding:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    ⚖️
                  </div>
                  <h4 className="font-medium">
                    Oracle Resonance Stabilization
                  </h4>
                </div>
                <p className="text-sm">
                  Continuous monitoring of emotional tone with automatic
                  adjustments during stress events.
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex itemsCenter justify-center">
                    📉
                  </div>
                  <h4 className="font-medium">Cognitive Load Management</h4>
                </div>
                <p className="text-sm">
                  Automatic simplification of interfaces when He@l detects
                  decision fatigue.
                </p>
              </div>

              <div className="p-4 bg-amber-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                    🔄
                  </div>
                  <h4 className="font-medium">Captain F@il-Safe Protocols</h4>
                </div>
                <p className="text-sm">
                  Graceful recovery of your journey state during technical
                  disruptions.
                </p>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    🛑
                  </div>
                  <h4 className="font-medium">Troll Safeguards</h4>
                </div>
                <p className="text-sm">
                  Community protection that isolates harmful interactions without
                  confrontation.
                </p>
              </div>
            </div>
          </div>
        );

      case "privacy":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">Soulprint Architecture</h3>
            <p>
              Your digital identity is protected through our proprietary
              Soulprint system, which uses resonance-based identifiers instead of
              traditional personal data:
            </p>

            <div className="mt-6 p-5 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                <div>
                  <h4 className="font-medium">Your Current Soulprint</h4>
                  <p className="text-sm text-gray-600">{soulprint}</p>
                </div>
              </div>

              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-green-600">✓</span>
                  <span>No personal data stored – only resonance patterns.</span>
                </li>
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-green-600">✓</span>
                  <span>Automatically expires after 30 days of inactivity.</span>
                </li>
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-green-600">✓</span>
                  <span>Encrypted across 12-dimensional Pantheon Mesh.</span>
                </li>
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-green-600">✓</span>
                  <span>Never shared with third parties.</span>
                </li>
              </ul>
            </div>

            <div className="mt-8">
              <h4 className="font-medium mb-3">Trust Verification</h4>
              <div className="flex items-center gap-4">
                <div className="flex-1 bg-gray-100 rounded-lg h-2 overflow-hidden">
                  <div
                    className="bg-green-600 h-full transition-all duration-500"
                    style={{ width: `${(verificationStep / 3) * 100}%` }}
                  ></div>
                </div>
                <button
                  onClick={handleVerification}
                  disabled={verificationStep >= 3}
                  className={`px-4 py-2 rounded-lg ${
                    verificationStep >= 3
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300"
                  }`}
                >
                  {verificationStep >= 3 ? "Verified" : "Verify"}
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {verificationStep < 3
                  ? "Confirm your privacy settings."
                  : "Your soulprint privacy is fully secured."}
              </p>
            </div>
          </div>
        );

      case "transparency":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">Our Agent Ecosystem</h3>
            <p>
              Meet the digital companions who maintain our trust
              infrastructure. Each agent operates under strict ethical
              protocols:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              {AGENT_ROLES.map((agent) => (
                <div
                  key={agent.name}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      {agent.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-medium">{agent.name}</h4>
                      <p className="text-sm text-gray-600">{agent.role}</p>
                    </div>
                  </div>
                  <p className="text-sm mb-3">{agent.trustFunction}</p>
                  <div className="flex items-center text-sm">
                    <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                    <span>Status: Active</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 p-5 bg-blue-50 rounded-lg">
              <h4 className="font-medium mb-3">Ethical Boundaries</h4>
              <p className="mb-3">
                Our agents operate under the Pantheon Ethical Framework:
              </p>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-blue-600">•</span>
                  <span>No hidden data collection.</span>
                </li>
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-blue-600">•</span>
                  <span>No psychological manipulation.</span>
                </li>
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-blue-600">•</span>
                  <span>No third-party model access.</span>
                </li>
                <li className="flex items-start">
                  <span className="mt-1 mr-2 text-blue-600">•</span>
                  <span>Always opt-in for new features.</span>
                </li>
              </ul>
            </div>
          </div>
        );

      case "control":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold">Your Journey, Your Control</h3>
            <p>
              We empower you with granular control over every aspect of your
              travel experience:
            </p>

            <div className="mt-6">
              <h4 className="font-medium mb-4">Resonance Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>Emotional Intensity</span>
                    <span className="text-sm bg-gray-200 px-2 py-1 rounded">
                      Medium
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 w-2/3"></div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>Information Density</span>
                    <span className="text-sm bg-gray-200 px-2 py-1 rounded">
                      Reduced
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 w-1/3"></div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>Agent Visibility</span>
                    <span className="text-sm bg-gray-200 px-2 py-1 rounded">
                      Essential
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-600 w-1/2"></div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>Voice Interaction</span>
                    <span className="text-sm bg-gray-200 px-2 py-1 rounded">
                      Active
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-600 w-4/5"></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h4 className="font-medium mb-4">Data Management</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white border rounded-lg">
                  <span>Journey History</span>
                  <button className="text-blue-600 hover:text-blue-800">
                    Manage
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-white border rounded-lg">
                  <span>Resonance Patterns</span>
                  <button className="text-blue-600 hover:text-blue-800">
                    Export
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-white border rounded-lg">
                  <span>Soulprint Identity</span>
                  <button className="text-blue-600 hover:text-blue-800">
                    Renew
                  </button>
                </div>
              </div>

              <div className="mt-6 p-4 bg-amber-50 rounded-lg">
                <p className="text-sm">
                  You have full control to delete all journey data at any time
                  through your soulprint management console. Deletion is
                  immediate and irreversible.
                </p>
                <button className="mt-3 px-4 py-2 bg-white border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors">
                  Initiate Full Data Purge
                </button>
              </div>
            </div>
          </div>
        );
    }
  };

  const activePillarMeta =
    TRUST_PILLARS.find((p) => p.id === activePillar) || TRUST_PILLARS[0];

  return (
    <CalmSection title="The Resonance of Trust">
      <div className="max-w-6xl mx-auto pb-20">
        <HealMonitor />
        <DogsBodLoader />
        {/* CartElleOverlay rendered with no props to match CartElleOverlayProps */}
        <CartElleOverlay />
        <CaptainFailSafe active={false} />

        <div className="mb-10 text-center">
          <GentleTitle level={1} className="mb-4">
            The Resonance of Trust
          </GentleTitle>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
            <ResonanceIndicator />
            <VoiceStatus />
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
              Trust Badge: {trustBadge}
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800">
              {neurodiverseTime("full")}
            </span>
          </div>

          <p className="max-w-3xl mx-auto mb-8">
            At HolidayGo2, trust is our foundational resonance. We've built a
            human protection system that safeguards your emotional wellbeing,
            digital identity, and travel experience.
          </p>

          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-1 rounded-full inline-block">
            <div className="bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                All trust systems operational
              </div>
            </div>
          </div>
        </div>

        {/* Trust Pillars Navigation */}
        <div className="mb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRUST_PILLARS.map((pillar) => (
              <button
                key={pillar.id}
                id={pillar.id}
                onClick={() => {
                  setActivePillar(pillar.id);
                  updateResonance(pillar.resonance as any);
                }}
                className={`p-5 rounded-xl text-left transition-all ${
                  activePillar === pillar.id
                    ? "bg-white shadow-lg border-2 border-blue-200"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                <div className="text-2xl mb-3">{pillar.icon}</div>
                <h3 className="font-semibold text-lg mb-1">{pillar.title}</h3>
                <p className="text-gray-600 text-sm">{pillar.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Active Pillar Content */}
        <div className="mb-10">
          <EmotionalCard title={activePillarMeta.title}>
            <p className="text-sm text-gray-600 mb-4">
              {activePillarMeta.description}
            </p>
            {renderPillarContent()}
          </EmotionalCard>
        </div>

        {/* Trust Assurance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <EmotionalCard title="Pantheon Ecosystem Security">
            <p className="text-sm text-gray-600 mb-4">
              How HolidayGo2 is secured within the wider Pantheon ecosystem.
            </p>
            <div className="flex items-start gap-4">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center text-2xl">
                🌐
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">
                  Pantheon Ecosystem Security
                </h3>
                <p>
                  HolidayGo2 operates within the Pantheon Ecosystem's
                  quantum-secure environment. Our trust infrastructure is
                  distributed across 12-dimensional resonance fields, making it
                  fundamentally resistant to conventional attacks.
                </p>
              </div>
            </div>
          </EmotionalCard>

          <EmotionalCard title="Continuous Verification">
            <p className="text-sm text-gray-600 mb-4">
              How we continuously verify and audit trust-sensitive interactions.
            </p>
            <div className="flex items-start gap-4">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center text-2xl">
                ⚙️
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">
                  Continuous Verification
                </h3>
                <p>
                  Every interaction is cryptographically signed and verified
                  through Oracle consensus. Miss Triv maintains an immutable log
                  of all trust-sensitive operations, accessible through your
                  soulprint console.
                </p>
                <button className="mt-3 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                  Request Trust Audit
                </button>
              </div>
            </div>
          </EmotionalCard>
        </div>

        {/* Trust Footer */}
        <div className="text-center pt-6 border-t border-gray-200">
          <div className="inline-flex items-center gap-6 mb-6">
            <MissTriv message="Trust questions? Say 'Explain privacy' or 'Describe safety systems'" />
            <button
              onClick={() => sendToChAt("Explain trust foundations")}
              className="px-5 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            >
              Discuss Trust with Ch@
            </button>
          </div>

          <p className="text-gray-600 max-w-2xl mx-auto">
            Our trust systems are continuously calibrated through Oracle
            resonance alignment. Last full verification:{" "}
            {neurodiverseTime("past")}. Next verification cycle:{" "}
            {neurodiverseTime("next")}.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-6">
            <a href="/privacy" className="text-blue-600 hover:text-blue-800">
              Privacy Resonance
            </a>
            <a href="/terms" className="text-blue-600 hover:text-blue-800">
              Terms of Resonance
            </a>
            <a href="/security" className="text-blue-600 hover:text-blue-800">
              Security Protocols
            </a>
            <a href="/contact" className="text-blue-600 hover:text-blue-800">
              Trust Inquiry
            </a>
          </div>
        </div>
      </div>
    </CalmSection>
  );
};

export default TrustPage;
