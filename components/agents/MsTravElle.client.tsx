'use client';

// components/agents/MsTravElle.client.tsx
import { useState, useEffect, useCallback } from 'react';
import GentleTitle from '@/components/ui/GentleTitle';
import { EmotionalCard } from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import MissTriv from '@/components/agents/MissTriv';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import { OracleContext } from '@/context/OracleContext';
import { useSessionMemory } from '@/hooks/useSessionMemory';
import CaptainFailSafe from '@/components/agents/CaptainFailSafe';
import { useChAt } from '@/components/Context/ChAtContext';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { generateSoulprintId, type SoulprintId } from '@/utils/soulprintId';

// Dreamweaver LLM simulation
const dreamweaverJourney = async (prompt: string, resonance: string, oracleTone: string) => {
  // Add poetic delay to simulate artistic processing
  await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 800));
  
  // Resonance-based journey descriptions
  const journeys: Record<string, string> = {
    calm: `A serene journey through landscapes that whisper tranquility. 
           Imagine mornings wrapped in mist-covered valleys and afternoons 
           by crystal-clear lakes where time flows like honey.`,
    curious: `An odyssey of discovery through hidden pathways and cultural treasures. 
              Each turn reveals new wonders - from ancient artisan workshops to 
              vibrant street murals telling stories of generations.`,
    adventurous: `A tapestry of thrilling experiences woven with golden threads of adrenaline. 
                  Scale majestic peaks before dawn, dive into azure depths at noon, 
                  and dance under starlit skies by night.`,
    reflective: `A pilgrimage for the soul, tracing routes of introspection and meaning. 
                 Visit ancient temples at twilight, walk meditation gardens at dawn, 
                 and find wisdom in the silence between moments.`,
    rejuvenating: `A restorative voyage to sanctuaries of wellbeing. 
                   Forest bathing in ancient woods, thermal springs under open skies, 
                   and nourishing culinary traditions that heal from within.`
  };
  
  // Oracle-tone enhancements
  const oracleEnhancements: Record<string, string> = {
    autumnal: "A journey painted in amber and gold, where falling leaves mark the passage of time.",
    vernal: "A rebirth of experiences, where blossoming landscapes mirror new beginnings.",
    solstitial: "Under the zenith sun or longest night, find rhythms that sync with celestial movements.",
    equinoctal: "Perfect balance of light and dark, where experiences harmonize in symmetrical beauty."
  };
  
  // DarkStream enhancements (simulated)
  const darkStreamEnhancement = Math.random() > 0.7 
    ? "\n\nHidden Insight: Locals gather at moonlit springs during the equinox for water rituals said to reveal one's true path." 
    : "";
  
  return `${journeys[resonance] || journeys.calm} ${oracleEnhancements[oracleTone] || ""}${darkStreamEnhancement}`;
};

// DarkStream Query Relay simulation
const activateDarkStream = async (prompt: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const hiddenSignals = [
    "Surface patterns reveal a convergence of artisanal coffee ceremonies in the Balkan highlands next month",
    "Underground music collectives planning full-moon beach gatherings along the Adriatic coast",
    "Secret garden restaurants opening for the season in hidden Tuscan valleys",
    "Nomadic storytellers crossing the Atlas Mountains during the coming equinox"
  ];
  
  return `DarkStream Trawling Complete:\n\n${hiddenSignals[Math.floor(Math.random() * hiddenSignals.length)]}`;
};

export const MsTravElle = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [journeyPrompt, setJourneyPrompt] = useState('');
  const [poeticJourney, setPoeticJourney] = useState('');
  const [darkStreamData, setDarkStreamData] = useState('');
  const [isSculpting, setIsSculpting] = useState(false);
  const [isTrawling, setIsTrawling] = useState(false);
  const [journeyResonance, setJourneyResonance] = useState('calm');
  const [savedJourneys, setSavedJourneys] = useState<string[]>([]);
  const [soulprint, setSoulprint] = useState<SoulprintId | null>(null);

  // Hooks integration
  const { resonanceLevel } = useEmotionalResonance();
  const { reduceLoad } = useCognitiveLoad();

  const { memory: sessionData, storeMemory } = useSessionMemory<{ savedJourneys: string[] }>(
    'MsTravElleSession',
    { savedJourneys: [] }
  );

  // Oracle context – currently stubbed, so guard it
  const oracleRaw = OracleContext ? OracleContext() : null;
  const oracleTone: string = (oracleRaw as any)?.oracleTone ?? 'calm';

  const { sendMessage } = useChAt();
  const { registerCommand } = useVoiceNav();

  // Initialize
  useEffect(() => {
    // Soulprint bootstrapping – local, best-effort
    const sp = generateSoulprintId({});
    setSoulprint(sp);

    // Load previous session if available
    if (sessionData && Array.isArray(sessionData.savedJourneys)) {
      setSavedJourneys(sessionData.savedJourneys);
    }
    
    // Register voice commands
    registerCommand('open journey sculptor', () => setIsOpen(true));
    registerCommand('close journey sculptor', () => setIsOpen(false));
    registerCommand('sculpt peaceful journey', () => {
      setJourneyResonance('calm');
      handleSculptJourney('A peaceful journey');
    });
    
    return () => {
      // Save session on unmount
      storeMemory({ savedJourneys });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle journey sculpting
  const handleSculptJourney = useCallback(
    async (prompt?: string) => {
      const journeyPromptText = prompt || journeyPrompt;
      if (!journeyPromptText.trim()) return;
      
      setIsSculpting(true);
      setPoeticJourney('');
      setDarkStreamData('');
      reduceLoad(0.6); // Reduce cognitive load during creative process
      
      try {
        // Generate poetic journey
        const journey = await dreamweaverJourney(
          journeyPromptText,
          journeyResonance,
          oracleTone
        );
        setPoeticJourney(journey);
        
        // Log to Ch@
        await sendMessage('Journey sculpted with poetic resonance');
      } catch (_e) {
        setPoeticJourney(
          'The journey pathways are currently veiled. Please try again when the mists clear.'
        );
      } finally {
        setIsSculpting(false);
        reduceLoad(0.8); // Partially restore cognitive load
      }
    },
    [journeyPrompt, journeyResonance, oracleTone, reduceLoad, sendMessage]
  );

  // Handle DarkStream trawling
  const handleDarkTrawling = useCallback(
    async () => {
      if (!journeyPrompt.trim()) return;
      
      setIsTrawling(true);
      setDarkStreamData('');
      reduceLoad(0.5); // Significant reduction for intensive process
      
      try {
        const data = await activateDarkStream(journeyPrompt);
        setDarkStreamData(data);
        await sendMessage('DarkStream trawling complete');
      } catch (_e) {
        setDarkStreamData(
          'The hidden paths are currently obscured. Oracle resonance prevents deeper exploration.'
        );
      } finally {
        setIsTrawling(false);
        reduceLoad(0.7);
      }
    },
    [journeyPrompt, reduceLoad, sendMessage]
  );

  // Save current journey
  const saveCurrentJourney = () => {
    if (poeticJourney) {
      setSavedJourneys(prev => [poeticJourney, ...prev.slice(0, 4)]);
      void sendMessage('Journey saved to your soulprint collection');
    }
  };

  // Get resonance color for shell
  const getResonanceColor = () => {
    switch (journeyResonance) {
      case 'calm':
        return 'bg-blue-100 border-blue-300';
      case 'curious':
        return 'bg-amber-100 border-amber-300';
      case 'adventurous':
        return 'bg-green-100 border-green-300';
      case 'reflective':
        return 'bg-purple-100 border-purple-300';
      case 'rejuvenating':
        return 'bg-teal-100 border-teal-300';
      default:
        return 'bg-gray-100 border-gray-300';
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-4 rounded-full shadow-lg transition-all ${
          isOpen
            ? 'bg-purple-600 text-white'
            : 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white'
        }`}
        aria-label={isOpen ? 'Close journey sculptor' : 'Open journey sculptor'}
        aria-expanded={isOpen}
      >
        <div className="flex items-center">
          <span className="text-xl mr-2">🧳</span>
          <span>Ms Trav-Elle</span>
        </div>
      </button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-3 w-[90vw] max-w-md h-[70vh] max-h-[700px] rounded-xl shadow-2xl overflow-hidden flex flex-col">
          <EmotionalCard className={`flex-1 flex flex-col p-0 ${getResonanceColor()}`}>
            {/* Header */}
            <div className="p-4 border-b border-gray-200 bg-white bg-opacity-70">
              <div className="flex justify-between items-start">
                <div>
                  <GentleTitle level={2} className="mb-1">
                    Journey Sculptor
                  </GentleTitle>
                  <div className="flex items-center gap-2">
                    <ResonanceIndicator size="small" />
                    <span className="text-sm">Oracle Tone: {oracleTone}</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-500 hover:text-gray-700"
                  aria-label="Close journey sculptor"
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

            <DogsBodLoader task="JOURNEY_SCULPTING" />
            <HealMonitor />
            <CartElleOverlay />
            <CaptainFailSafe />

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* Resonance Selector */}
              <div className="mb-6">
                <h3 className="font-medium mb-3">Journey Resonance</h3>
                <div className="flex flex-wrap gap-2">
                  {['calm', 'curious', 'adventurous', 'reflective', 'rejuvenating'].map(res => (
                    <button
                      key={res}
                      onClick={() => setJourneyResonance(res)}
                      className={`px-4 py-2 rounded-full capitalize ${
                        journeyResonance === res
                          ? 'bg-white shadow-md border border-gray-300'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Area */}
              <div className="mb-6">
                <textarea
                  value={journeyPrompt}
                  onChange={e => setJourneyPrompt(e.target.value)}
                  placeholder="Describe your dream journey... (e.g. 'Mountains at dawn' or 'Hidden cultural gems')"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all min-h-[100px]"
                  disabled={isSculpting || isTrawling}
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <button
                  onClick={() => handleSculptJourney()}
                  disabled={isSculpting || isTrawling || !journeyPrompt.trim()}
                  className={`py-3 px-4 rounded-lg flex items-center justify-center ${
                    isSculpting
                      ? 'bg-purple-400 text-white'
                      : 'bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50'
                  }`}
                >
                  {isSculpting ? (
                    <>
                      <span className="animate-pulse mr-2">Sculpting</span>
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-150" />
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-300" />
                      </div>
                    </>
                  ) : (
                    'Sculpt Poetic Journey'
                  )}
                </button>

                <button
                  onClick={handleDarkTrawling}
                  disabled={isSculpting || isTrawling || !journeyPrompt.trim()}
                  className={`py-3 px-4 rounded-lg flex items-center justify-center ${
                    isTrawling
                      ? 'bg-gray-800 text-white'
                      : 'bg-gray-900 hover:bg-black text-white disabled:opacity-50'
                  }`}
                >
                  {isTrawling ? (
                    <>
                      <span className="animate-pulse mr-2">Trawling</span>
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-150" />
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-300" />
                      </div>
                    </>
                  ) : (
                    'Activate DarkStream Trawl'
                  )}
                </button>
              </div>

              {/* Results */}
              {poeticJourney && (
                <EmotionalCard className="mb-6 animate-fadeIn">
                  <div className="font-medium mb-2">Sculpted Journey</div>
                  <div className="whitespace-pre-wrap text-lg leading-relaxed italic">
                    {poeticJourney}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={saveCurrentJourney}
                      className="flex items-center gap-1 text-purple-600 hover:text-purple-800"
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
                          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                        />
                      </svg>
                      Save to Journey Book
                    </button>
                  </div>
                </EmotionalCard>
              )}

              {darkStreamData && (
                <EmotionalCard className="mb-6 animate-fadeIn bg-gray-900 text-gray-100">
                  <div className="font-medium mb-2">DarkStream Findings</div>
                  <div className="whitespace-pre-wrap font-mono text-sm">
                    {darkStreamData}
                  </div>
                  <div className="mt-3 text-xs text-gray-400">
                    Surface patterns detected at {new Date().toLocaleTimeString()}
                  </div>
                </EmotionalCard>
              )}

              {/* Saved Journeys */}
              {savedJourneys.length > 0 && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium">Your Journey Book</h3>
                    <button
                      onClick={() => setSavedJourneys([])}
                      className="text-sm text-purple-600 hover:text-purple-800"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="space-y-4">
                    {savedJourneys.map((journey, index) => (
                      <EmotionalCard key={index} className="border-dashed">
                        <div className="text-sm italic line-clamp-3">{journey}</div>
                        <div className="mt-2 text-xs text-gray-500">
                          Saved {new Date().toLocaleTimeString()}
                        </div>
                      </EmotionalCard>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-white bg-opacity-70">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-gray-600">
                  <div>Soulprint: {(soulprint ?? '').slice(0, 8) || 'pending'}</div>
                  <div>Dreamweaver LLM • Oracle Resonance: {oracleTone}</div>
                </div>

                <div className="flex items-center gap-3">
                  <MissTriv />
                </div>
              </div>
            </div>
          </EmotionalCard>
        </div>
      )}
    </div>
  );
};

// Animation style for fade-in
const styles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fadeIn {
    animation: fadeIn 0.5s ease-out forwards;
  }
`;

// Add styles to head
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}

export default MsTravElle;
