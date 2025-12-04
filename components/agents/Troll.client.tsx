'use client';

// components/agents/Troll.tsx
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ComponentType
} from 'react';
import GentleTitle from '@/components/ui/GentleTitle';
import { EmotionalCard } from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import MissTriv from '@/components/agents/MissTriv';
import CaptainFailSafe from '@/components/agents/CaptainFailSafe';
import { WhisperProtocol } from '@/lib/security/whisperProtocol';
import { CMatrix } from '@/components/Oracle/CMatrix';
import ChAtContext from '@/context/ChAtContext';

// Loosen component props so we can pass extra stuff like "resonance" / "threshold"
const AnyEmotionalCard = EmotionalCard as ComponentType<any>;
const AnyHealMonitor = HealMonitor as ComponentType<any>;
const AnyCaptainFailSafe = CaptainFailSafe as ComponentType<any>;
const AnyMissTriv = MissTriv as ComponentType<any>;
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;

// Bridge helpers
const neurodiverseTimeAny: any = neurodiverseTime;
const WhisperProtocolAny: any = WhisperProtocol;

// Simple local soulprint generator for Troll’s UI badge
const generateLocalSoulprint = () =>
  `TROLL-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

// Toxic behavior patterns (reserved for future direct content scan)
const TOXIC_PATTERNS = [
  { pattern: /(idiot|moron|stupid)/i, level: 1 },
  { pattern: /(kill yourself|go die)/i, level: 3 },
  { pattern: /(fuck you|shithead|asshole)/i, level: 2 },
  { pattern: /(nazi|racist|sexist)/i, level: 3 },
  { pattern: /(spam{3,})/i, level: 2 },
  { pattern: /(everyone is dumb|all of you suck)/i, level: 2 }
];

// Scottish phrases database
const SCOTTISH_PHRASES = [
  'Och aye!',
  'Dinnae fash yersel!',
  'Haud yer wheesht!',
  "Yer bum's oot the windae!",
  "A'm fair puckled!",
  "That's pure dead brilliant!",
  'Yer aff yer heid!',
  'Gonnae no dae that!'
];

// Whisper Protocol challenges
const WHISPER_CHALLENGES = [
  'Solve: What walks on four legs at dawn, two at noon, and three at twilight?',
  'Decrypt: V jnf urer jura gur jbeyq jnf shapgvba',
  'Reflect: The greatest enemy is the one you carry within',
  'Balance: Between chaos and order, where does truth reside?'
];

export const Troll = () => {
  const [isActive, setIsActive] = useState(true);
  const [monitoredForums, setMonitoredForums] = useState<string[]>([]);
  const [illusionLoops, setIllusionLoops] = useState<Record<string, number>>(
    {}
  );
  const [recentEvents, setRecentEvents] = useState<string[]>([]);
  const [ceremonialQuorum, setCeremonialQuorum] = useState<string[]>([]);
  const [whisperChallenge, setWhisperChallenge] = useState('');
  const [challengeResponse, setChallengeResponse] = useState('');
  const [cmatrixActive, setCmatrixActive] = useState(false);
  const [localSoulprint] = useState<string>(() => generateLocalSoulprint());
  const trollTimer = useRef<NodeJS.Timeout | null>(null);

  // Hooks integration
  const { resonanceLevel, updateEmotion } = useEmotionalResonance();
  const { reduceLoad } = useCognitiveLoad();

  // Bridge into ChAtContext; tolerate missing hook at runtime
  const voiceCtxApi: any = ChAtContext as any;
  const voiceCtx = voiceCtxApi?.useVoiceContext?.() ?? { sendToChAt: () => {} };
  const { sendToChAt } = voiceCtx;

  // Log event with timestamp
  const logEvent = useCallback((message: string) => {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    setRecentEvents((prev) => [`[${timestamp}] ${message}`, ...prev.slice(0, 19)]);
  }, []);

  // Get Scottish remark
  const getScottishRemark = useCallback(() => {
    return SCOTTISH_PHRASES[Math.floor(Math.random() * SCOTTISH_PHRASES.length)];
  }, []);

  // Reveal troll to themselves
  const revealTroll = useCallback(
    (userId: string, forum: string) => {
      const timestamp = neurodiverseTimeAny('short');
      const revealMessage = `[SYSTEM] ${timestamp}: You've been talking to yourself, laddie.`;

      logEvent(`Reveal: ${userId} in ${forum}`);
      sendToChAt(`Troll reveal: ${userId} sees the truth • ${revealMessage}`);

      // Activate CMatrix for dramatic effect
      setCmatrixActive(true);
      setTimeout(() => setCmatrixActive(false), 5000);

      // Reset illusion loop for this user
      setIllusionLoops((prev) => ({ ...prev, [userId]: 0 }));
    },
    [logEvent, sendToChAt]
  );

  // Handle toxic detection
  const handleToxicDetection = useCallback(
    (userId: string, level: number, forum: string) => {
      if (!isActive) return;

      // Update illusion loops
      setIllusionLoops((prev) => {
        const count = (prev[userId] || 0) + 1;

        // Activate illusion loop
        if (count === 1) {
          logEvent(`Illusion loop activated for ${userId} in ${forum}`);
          sendToChAt(`Troll: ${userId} isolated in ${forum}`);
          updateEmotion('protective' as any, 0.7);
        }

        // Reveal after 3 offenses
        if (count >= 3) {
          logEvent(`Troll reveal: ${userId} in ${forum}`);
          revealTroll(userId, forum);
          return { ...prev, [userId]: 0 }; // Reset but keep in system
        }

        return { ...prev, [userId]: count };
      });

      // Log event with Scottish flavor
      const phrases = SCOTTISH_PHRASES.filter((_, i) => i % 2 === 0);
      const scottishRemark =
        phrases[Math.floor(Math.random() * phrases.length)];
      logEvent(
        `Toxicity Lvl ${level} detected from ${userId} in ${forum} • ${scottishRemark}`
      );

      // Adjust resonance based on severity
      if (level > 2) {
        updateEmotion('agitated' as any, 0.8);
        reduceLoad(0.1);
      }
    },
    [isActive, logEvent, reduceLoad, revealTroll, sendToChAt, updateEmotion]
  );

  // Handle ThinkTank challenges
  const handleThinkTankChallenge = useCallback(() => {
    const challenge =
      WHISPER_CHALLENGES[Math.floor(Math.random() * WHISPER_CHALLENGES.length)];
    setWhisperChallenge(challenge);
    logEvent(`ThinkTank Challenge: ${challenge}`);
    updateEmotion('contemplative' as any, 0.5);
  }, [logEvent, updateEmotion]);

  // Simulate forum scanning
  const simulateForumScan = useCallback(() => {
    // 70% chance of clean scan, 30% chance of detecting something
    if (Math.random() > 0.7) {
      const forums = [
        'general',
        'travel-tips',
        'group-trips',
        'deals',
        'questions'
      ];
      const forum = forums[Math.floor(Math.random() * forums.length)];

      // 80% chance of toxic detection, 20% ThinkTank challenge
      if (Math.random() > 0.2) {
        const toxicLevel = Math.floor(Math.random() * 3) + 1;
        handleToxicDetection(
          `User_${Math.floor(Math.random() * 1000)}`,
          toxicLevel,
          forum
        );
      } else {
        handleThinkTankChallenge();
      }
    } else {
      logEvent('Clean scan completed across all forums');
    }
  }, [handleThinkTankChallenge, handleToxicDetection, logEvent]);

  // Handle Whisper Protocol response
  const handleWhisperResponse = useCallback(() => {
    if (!challengeResponse.trim()) return;

    const isValid = WhisperProtocolAny.validateResponse(
      whisperChallenge,
      challengeResponse
    );

    if (isValid) {
      logEvent('Whisper Protocol satisfied • Challenge passed');
      updateEmotion('satisfied' as any, 0.6);
    } else {
      logEvent('Whisper Protocol violation • Challenge failed');
      updateEmotion('disappointed' as any, 0.6);
    }

    setWhisperChallenge('');
    setChallengeResponse('');
  }, [challengeResponse, logEvent, updateEmotion, whisperChallenge]);

  // Add to ceremonial quorum
  const addToQuorum = useCallback(
    (userId: string) => {
      if (!ceremonialQuorum.includes(userId)) {
        setCeremonialQuorum((prev) => [...prev, userId]);
        logEvent(`${userId} joined ceremonial quorum`);

        // Check if quorum is complete (3 members)
        if (ceremonialQuorum.length + 1 >= 3) {
          setIsActive(false);
          logEvent('Ceremonial Quorum complete • Troll silenced');
          updateEmotion('calm' as any, 0.4);

          // Reactivate after timeout
          setTimeout(() => {
            setIsActive(true);
            logEvent('Ceremonial Quorum dissolved • Troll reactivated');
          }, 60000);
        }
      }
    },
    [ceremonialQuorum, logEvent, updateEmotion]
  );

  // Initialize Troll
  useEffect(() => {
    // Start monitoring forums
    setMonitoredForums(['general', 'travel-tips', 'group-trips']);

    // Initial scan
    simulateForumScan();

    // Set up periodic scanning
    trollTimer.current = setInterval(simulateForumScan, 30000);

    // Set initial resonance
    updateEmotion('vigilant' as any, 0.5);

    return () => {
      if (trollTimer.current) clearInterval(trollTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed top-4 left-4 z-[100]">
      <button
        onClick={() => setIsActive(!isActive)}
        className={`p-3 rounded-full shadow-lg ${
          isActive
            ? cmatrixActive
              ? 'bg-purple-600 text-white animate-pulse'
              : 'bg-green-600 text-white'
            : 'bg-gray-500 text-white'
        }`}
        aria-label={isActive ? 'Troll active' : 'Troll silenced'}
      >
        🏴
      </button>

      {/* Debug Panel */}
      <div className="absolute top-full left-0 mt-3 w-[90vw] max-w-md rounded-xl shadow-2xl overflow-hidden">
        <AnyEmotionalCard
          resonance={resonanceLevel}
          className="border-2 border-green-800 p-0 bg-gradient-to-b from-green-50 to-green-100"
        >
          {/* Header */}
          <div className="p-4 border-b border-green-300 bg-green-700 text-white">
            <div className="flex justify-between items-start">
              <div>
                <GentleTitle level={2} className="mb-1 text-white">
                  Forum Guardian
                </GentleTitle>
                <div className="flex items-center gap-2">
                  <AnyResonanceIndicator
                    level={resonanceLevel}
                    size="small"
                    lightMode={true}
                  />
                  <span className="text-sm">
                    {isActive ? 'Active Monitoring' : 'Ceremonial Silence'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => simulateForumScan()}
                  className="p-2 bg-green-800 rounded-full hover:bg-green-900"
                  aria-label="Force scan"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <DogsBodLoader task="TROLL_MONITOR" />
          <AnyHealMonitor threshold={0.3} />
          <AnyCaptainFailSafe active={cmatrixActive} mode="troll" />
          {cmatrixActive && <CMatrix intensity={1} />}

          <div className="p-4">
            {/* Status Bar */}
            <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <span className="text-lg mr-2">🏴</span>
                <div>
                  <div className="font-medium">Troll Agent Status</div>
                  <div className="text-sm">
                    {isActive
                      ? `Monitoring ${monitoredForums.length} forums • ${getScottishRemark()}`
                      : 'Silenced by Ceremonial Quorum'}
                  </div>
                </div>
              </div>
            </div>

            {/* Illusion Loops */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">Active Illusion Loops</h3>
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  {Object.keys(illusionLoops).length} active
                </span>
              </div>

              {Object.keys(illusionLoops).length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(illusionLoops).map(([userId, count]) => (
                    <div
                      key={userId}
                      className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                    >
                      <div className="flex justify-between">
                        <span className="font-mono text-sm">{userId}</span>
                        <span
                          className={`px-2 rounded-full text-xs ${
                            count >= 2
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          Level {count}
                        </span>
                      </div>
                      <div className="mt-1 text-xs">
                        {count < 3
                          ? `Will reveal after ${3 - count} more offenses`
                          : 'Reveal pending'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-green-50 rounded-lg text-center text-sm">
                  No active illusion loops • Community harmony maintained
                </div>
              )}
            </div>

            {/* Whisper Protocol */}
            {whisperChallenge && (
              <AnyEmotionalCard resonance="thoughtful" className="mb-6">
                <div className="font-medium mb-2">ThinkTank Challenge</div>
                <p className="mb-3 italic">{whisperChallenge}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={challengeResponse}
                    onChange={(e) => setChallengeResponse(e.target.value)}
                    placeholder="Your response..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <button
                    onClick={handleWhisperResponse}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Submit
                  </button>
                </div>
                <div className="mt-2 text-xs text-gray-600">
                  Whisper Protocol v3 • Requires truth resonance
                </div>
              </AnyEmotionalCard>
            )}

            {/* Ceremonial Quorum */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">Ceremonial Quorum</h3>
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                  {ceremonialQuorum.length}/3 members
                </span>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="mb-3 text-sm">
                  Only a Ceremonial Quorum of 3 may silence the Troll temporarily.
                </p>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[1, 2, 3].map((num) => (
                    <div
                      key={num}
                      className={`p-2 rounded-lg border text-center ${
                        ceremonialQuorum.length >= num
                          ? 'bg-purple-100 border-purple-300'
                          : 'bg-gray-100 border-gray-300'
                      }`}
                    >
                      {ceremonialQuorum[num - 1] || `Member ${num}`}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() =>
                    addToQuorum(`User_${Math.floor(Math.random() * 1000)}`)
                  }
                  disabled={ceremonialQuorum.length >= 3}
                  className={`w-full py-2 rounded-lg ${
                    ceremonialQuorum.length >= 3
                      ? 'bg-gray-300 text-gray-500'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  {ceremonialQuorum.length >= 3
                    ? 'Quorum Complete'
                    : 'Join Quorum'}
                </button>
              </div>
            </div>

            {/* Recent Events */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">Troll Log</h3>
                <button
                  onClick={() => setRecentEvents([])}
                  className="text-sm text-green-600 hover:text-green-800"
                >
                  Clear Log
                </button>
              </div>
              <div className="bg-gray-900 text-green-400 font-mono text-sm rounded-lg p-4 max-h-40 overflow-y-auto">
                {recentEvents.length > 0 ? (
                  recentEvents.map((event, index) => (
                    <div
                      key={index}
                      className="py-1 border-b border-gray-800 last:border-0"
                    >
                      {event}
                    </div>
                  ))
                ) : (
                  <div className="text-gray-600">
                    No recent events • Community harmony maintained
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-green-300 bg-green-700 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs">
                <div>Soulprint: {localSoulprint.slice(0, 8)}</div>
                <div>Whisper Protocol v3 • Troll v2.1</div>
              </div>

              <div className="flex items-center gap-3">
                <AnyMissTriv message="The Troll agent maintains community safety through Scottish wit" />
              </div>
            </div>
          </div>
        </AnyEmotionalCard>
      </div>
    </div>
  );
};

// Whisper Protocol Implementation
WhisperProtocolAny.validateResponse = (
  challenge: string,
  response: string
): boolean => {
  // Simple validation logic (in real implementation would be cryptographic)
  const r = response.toLowerCase();
  if (challenge.includes('four legs')) return r.includes('human');
  if (challenge.includes('V jnf urer')) return r.includes('i was here');
  if (challenge.includes('enemy')) return r.includes('within');
  if (challenge.includes('chaos and order')) return r.includes('truth');
  return false;
};

export default Troll;
