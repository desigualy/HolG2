'use client';

// components/agents/Oracle.tsx
import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type ComponentType
} from 'react';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import CaptainFailSafe from '@/components/agents/CaptainFailSafe';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { useSessionMemory } from '@/hooks/useSessionMemory';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import MissTriv from '@/components/agents/MissTriv';

// Loosen component props for this agent only
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;
const AnyDogsBodLoader = DogsBodLoader as ComponentType<any>;
const AnyHealMonitor = HealMonitor as ComponentType<any>;
const AnyCaptainFailSafe = CaptainFailSafe as ComponentType<any>;
const AnyMissTriv = MissTriv as ComponentType<any>;

// Bridge helper for flexible neurodiverseTime usage
const neurodiverseTimeAny: any = neurodiverseTime;

// Local soulprint badge generator (Troll-style)
const generateLocalSoulprint = () =>
  `ORACLE-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

// Seasonal tone mappings
const SEASONAL_TONES = {
  winter: { resonance: 'balanced', tone: 'crisp', icon: '❄️' },
  spring: { resonance: 'renewal', tone: 'fresh', icon: '🌱' },
  summer: { resonance: 'vibrant', tone: 'luminous', icon: '☀️' },
  autumn: { resonance: 'transitional', tone: 'amber', icon: '🍂' }
};

// Mood entropy thresholds
const ENTROPY_THRESHOLDS = {
  looping: 5, // Number of repeated patterns
  drift: 0.7, // Soulprint variance score
  distress: 0.4 // Resonance level threshold for distress
};

export const Oracle = () => {
  const [resonance, setResonance] = useState<string>('balanced');
  const [seasonalTone, setSeasonalTone] = useState(SEASONAL_TONES.winter);
  const [cmatrixActive, setCmatrixActive] = useState(false);
  const [entropyLevel, setEntropyLevel] = useState(0);
  const [soulprintVariance, setSoulprintVariance] = useState(0);
  const [debugMode, setDebugMode] = useState(false);
  const [recentPatterns, setRecentPatterns] = useState<string[]>([]);
  const [localSoulprint] = useState<string>(() => generateLocalSoulprint());
  const entropyTimer = useRef<NodeJS.Timeout | null>(null);

  // Hooks integration
  const { resonanceLevel, updateEmotion } = useEmotionalResonance();
  const { reduceLoad } = useCognitiveLoad();

  // Session memory – use actual hook shape
  const { data: sessionData } = useSessionMemory<{ resonance: string }>(
    'OracleState',
    { resonance: 'balanced' }
  );

  // ---- CORE CALLBACKS (must come before effects that use them) ----

  // Update seasonal resonance
  const updateSeasonalResonance = useCallback(() => {
    const tones = Object.values(SEASONAL_TONES);
    const currentIndex = tones.findIndex(
      (t) => t.tone === seasonalTone.tone
    );
    const nextIndex = (currentIndex + 1) % tones.length;

    const next = tones[nextIndex];
    setSeasonalTone(next);
    setResonance(next.resonance);
    reduceLoad(0.2);
  }, [seasonalTone, reduceLoad]);

  // Calculate soulprint variance
  const calculateSoulprintVariance = useCallback(() => {
    // Simulated variance calculation based on soulprint changes
    const variance = Math.min(
      1,
      Math.random() * 0.1 + soulprintVariance * 0.9
    );
    setSoulprintVariance(variance);

    // Track patterns for looping detection
    const pattern = variance > 0.6 ? 'high' : variance > 0.3 ? 'medium' : 'low';
    setRecentPatterns((prev) => [...prev.slice(-4), pattern]);
  }, [soulprintVariance]);

  // Activate CMatrix-style overlay
  const activateCMatrix = useCallback(
    (reason: string) => {
      if (!cmatrixActive) {
        setCmatrixActive(true);
        reduceLoad(0.3);

        // Deactivate after stabilization period
        setTimeout(() => {
          setCmatrixActive(false);
        }, 15000);
      }
    },
    [cmatrixActive, reduceLoad]
  );

  // Stabilize resonance
  const stabilizeResonance = useCallback(() => {
    setEntropyLevel(0);
    setResonance('balanced');
    setRecentPatterns([]);
    setSoulprintVariance(0);
    reduceLoad(0.5);

    if (entropyTimer.current) {
      clearTimeout(entropyTimer.current);
      entropyTimer.current = null;
    }
  }, [reduceLoad]);

  // ---- EFFECTS ----

  // Initialize Oracle
  useEffect(() => {
    // Enable dyslexia-friendly styles for Oracle view
    applyDyslexiaStyles(true);

    // Load from session if available
    if (sessionData && sessionData.resonance) {
      setResonance(sessionData.resonance);
    }

    // Set initial seasonal tone based on actual month
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) setSeasonalTone(SEASONAL_TONES.spring);
    else if (month >= 5 && month <= 7) setSeasonalTone(SEASONAL_TONES.summer);
    else if (month >= 8 && month <= 10) setSeasonalTone(SEASONAL_TONES.autumn);
    else setSeasonalTone(SEASONAL_TONES.winter);

    // Update resonance every hour
    const resonanceInterval = setInterval(
      () => updateSeasonalResonance(),
      60 * 60 * 1000
    );

    // Monitor for soulprint drift
    const varianceTimer = setInterval(
      () => calculateSoulprintVariance(),
      30 * 1000
    );

    // Cleanup
    return () => {
      // Flip dyslexia styles off on unmount
      applyDyslexiaStyles(false);
      clearInterval(resonanceInterval);
      clearInterval(varianceTimer);
      if (entropyTimer.current) clearTimeout(entropyTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push Oracle's resonance into global emotional context
  useEffect(() => {
    updateEmotion(resonance as any, 0.6);
  }, [resonance, updateEmotion]);

  // Detect mood entropy
  useEffect(() => {
    const numericResonance = Number(resonanceLevel as any) || 0;

    const entropyDetected =
      recentPatterns.length >= ENTROPY_THRESHOLDS.looping ||
      soulprintVariance >= ENTROPY_THRESHOLDS.drift ||
      // resonanceLevel numeric: treat low values as distress
      numericResonance <= ENTROPY_THRESHOLDS.distress;

    if (entropyDetected && entropyLevel < 1) {
      setEntropyLevel(1);
      activateCMatrix('entropy detected');
    }
  }, [
    recentPatterns,
    soulprintVariance,
    resonanceLevel,
    entropyLevel,
    activateCMatrix
  ]);

  // Handle entropy levels
  useEffect(() => {
    if (entropyLevel > 0) {
      entropyTimer.current = setTimeout(() => {
        setEntropyLevel((prev) => {
          if (prev < 3) return prev + 1;
          stabilizeResonance();
          return prev;
        });
      }, 8000);
    }

    return () => {
      if (entropyTimer.current) {
        clearTimeout(entropyTimer.current);
      }
    };
  }, [entropyLevel, stabilizeResonance]);

  // ---- UI HELPERS ----

  // Toggle debug mode (for admin/developer view)
  const toggleDebugMode = () => {
    setDebugMode((prev) => !prev);
    reduceLoad(debugMode ? 0.5 : 0.3);
  };

  // Get resonance color
  const getResonanceColor = () => {
    if (entropyLevel > 0) return 'bg-red-100 border-red-300';

    switch (resonance) {
      case 'balanced':
        return 'bg-green-100 border-green-300';
      case 'reflective':
        return 'bg-blue-100 border-blue-300';
      case 'renewal':
        return 'bg-teal-100 border-teal-300';
      case 'vibrant':
        return 'bg-amber-100 border-amber-300';
      case 'transitional':
        return 'bg-purple-100 border-purple-300';
      default:
        return 'bg-gray-100 border-gray-300';
    }
  };

  // Hidden mode (Oracle running silently, no UI)
  if (!debugMode) {
    return (
      <div className="hidden">
        <AnyDogsBodLoader task="ORACLE_STABILIZATION" silent={true} />
        <AnyHealMonitor
          threshold={ENTROPY_THRESHOLDS.distress}
          onDistress={() => activateCMatrix('heal distress')}
        />
        {cmatrixActive && <OracleMatrixOverlay intensity={entropyLevel} />}
      </div>
    );
  }

  // Debug / admin UI
  return (
    <div className="fixed top-4 right-4 z-[100]">
      <button
        onClick={toggleDebugMode}
        className={`p-3 rounded-full shadow-lg ${
          entropyLevel > 0
            ? 'bg-red-500 text-white animate-pulse'
            : cmatrixActive
            ? 'bg-blue-500 text-white'
            : 'bg-gray-800 text-white'
        }`}
        aria-label="Oracle resonance stabilizer"
      >
        {seasonalTone.icon}
      </button>

      {debugMode && (
        <div className="absolute top-full right-0 mt-3 w-[90vw] max-w-md rounded-xl shadow-2xl overflow-hidden">
          <div className={`p-5 border-b ${getResonanceColor()}`}>
            <div className="flex justify-between items-start">
              <div>
                <GentleTitle level={2} className="mb-1">
                  Resonance Stabilizer
                </GentleTitle>
                <div className="flex items-center gap-2">
                  <AnyResonanceIndicator
                    level={resonanceLevel}
                    size="small"
                    lightMode={true}
                  />
                  <span className="text-sm">
                    {entropyLevel > 0
                      ? `STABILIZING (LEVEL ${entropyLevel})`
                      : 'STABLE'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleDebugMode}
                  className="p-1 text-gray-500 hover:text-gray-700"
                  aria-label="Close debug view"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <AnyDogsBodLoader task="ORACLE_DEBUG" />
          <AnyCaptainFailSafe active={entropyLevel > 0} mode="resonance" />
          {cmatrixActive && <OracleMatrixOverlay intensity={entropyLevel} />}

          <div className="bg-white p-5">
            {/* Status Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Seasonal Tone</div>
                <div className="flex items-center">
                  <span className="text-2xl mr-2">{seasonalTone.icon}</span>
                  <div>
                    <div className="font-medium capitalize">
                      {seasonalTone.tone}
                    </div>
                    <div className="text-sm capitalize">
                      {seasonalTone.resonance}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">
                  Soulprint Variance
                </div>
                <div className="text-2xl font-mono mb-1">
                  {soulprintVariance.toFixed(2)}
                </div>
                <div
                  className={`h-1 w-full rounded-full ${
                    soulprintVariance < 0.3
                      ? 'bg-green-500'
                      : soulprintVariance < 0.6
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                  }`}
                ></div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Entropy Level</div>
                <div className="text-2xl font-mono mb-1">
                  {entropyLevel}/3
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3].map((level) => (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded-full ${
                        entropyLevel >= level
                          ? 'bg-red-500'
                          : 'bg-gray-200'
                      }`}
                    ></div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">
                  Pattern Detection
                </div>
                <div className="flex flex-wrap gap-1">
                  {recentPatterns.map((pattern, i) => (
                    <div
                      key={i}
                      className={`px-2 py-1 text-xs rounded ${
                        pattern === 'high'
                          ? 'bg-red-100 text-red-800'
                          : pattern === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {pattern.charAt(0).toUpperCase()}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CMatrix Status */}
            <div
              className={`p-4 rounded-lg mb-6 ${
                cmatrixActive
                  ? 'bg-blue-50 border border-blue-200'
                  : 'bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <div className="font-medium">CMatrix Overlay</div>
                <div
                  className={`px-2 py-1 rounded-full text-xs ${
                    cmatrixActive
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {cmatrixActive ? 'ACTIVE' : 'STANDBY'}
                </div>
              </div>
              <p className="text-sm">
                {cmatrixActive
                  ? 'Stabilizing resonance patterns across the platform'
                  : 'Ready to activate during mood entropy or soulprint drift'}
              </p>
            </div>

            {/* Stabilization Controls */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => activateCMatrix('manual activation')}
                disabled={cmatrixActive}
                className={`py-2 px-4 rounded-lg ${
                  cmatrixActive
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {cmatrixActive ? 'Stabilizing...' : 'Activate Stabilization'}
              </button>

              <button
                onClick={stabilizeResonance}
                className="py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Force Resonance Calm
              </button>
            </div>

            {/* System Info */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 grid grid-cols-2 gap-2">
                <div>Soulprint ID:</div>
                <div className="font-mono">
                  {localSoulprint.slice(0, 12)}
                </div>

                <div>Last Stabilization:</div>
                <div>{neurodiverseTimeAny('full')}</div>

                <div>Next Seasonal Shift:</div>
                <div>{neurodiverseTimeAny('future', 6)}</div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-gray-600">
                Oracle v2.8 • Resonance Engine
              </div>

              <div className="flex items-center gap-3">
                <AnyMissTriv message="CMatrix overlay activates automatically during system instability" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Oracle-specific Matrix-style overlay, renamed to avoid CMatrix import conflicts
export const OracleMatrixOverlay = ({
  intensity = 1
}: {
  intensity?: number;
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number>(0);
  const characters =
    'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const fontSize = 14;

  // Draw function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width;
    canvas.height = height;

    const columns = Math.floor(width / fontSize);
    const drops: number[] = Array(columns)
      .fill(0)
      .map(() => Math.floor(Math.random() * -100));

    ctx.font = `${fontSize}px monospace`;

    const step = () => {
      // Trail clear
      ctx.fillStyle = `rgba(0, 15, 35, ${0.04 * intensity})`;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = `rgba(0, ${200 * intensity}, ${
        255 * intensity
      }, ${0.8 * intensity})`;

      for (let i = 0; i < drops.length; i++) {
        const text = characters.charAt(
          Math.floor(Math.random() * characters.length)
        );
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i]++;
      }

      animationRef.current = requestAnimationFrame(step);
    };

    step();
  }, [characters, fontSize, intensity]);

  useEffect(() => {
    animationRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[90] pointer-events-none mix-blend-screen"
      style={{
        opacity: Math.min(0.6, intensity * 0.2),
        animation: 'pulse 10s infinite alternate'
      }}
    />
  );
};

export default Oracle;
