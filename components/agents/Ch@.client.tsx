'use client';

// components/agents/Ch@.client.tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import GentleTitle from '@/components/ui/GentleTitle';
import { EmotionalCard } from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { useSpeechInput } from '@/hooks/voice/useSpeechInput';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import MissTriv from '@/components/agents/MissTriv';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import { OracleContext } from '@/context/OracleContext';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { useSessionMemory } from '@/hooks/useSessionMemory';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import CaptainFailSafe from '@/components/agents/CaptainFailSafe';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { generateSoulprintId, type SoulprintId } from '@/utils/soulprintId';

type ChatMessage = {
  text: string;
  sender: 'user' | 'agent';
  timestamp: number;
};

// Simulated DeepSeek LLM response
const simulateDeepSeekResponse = async (input: string, resonance: string) => {
  // Add slight delay to simulate processing
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700));
  
  // Resonance-based responses
  const responses: Record<string, string[]> = {
    calm: [
      'I understand completely. Shall we explore some serene options?',
      'That sounds lovely. I know just the peaceful destinations for you.',
      'A wonderful choice. Let me find the most calming experiences.',
    ],
    curious: [
      "Fascinating! I've discovered some intriguing options you might enjoy.",
      'What an interesting request! Let me uncover some unique possibilities.',
      "Your curiosity is inspiring. I've found some remarkable destinations.",
    ],
    overwhelmed: [
      "It's okay to take things slowly. Let me simplify this for you.",
      'Deep breaths. I will handle the details so you can relax.',
      'No need to rush. I will guide you through this step by step.',
    ],
    excited: [
      "Wonderful energy! I've found some thrilling options you will love!",
      'Your enthusiasm is contagious! Let us find the perfect adventure.',
      'How exciting! I have uncovered some truly spectacular experiences.',
    ],
    default: [
      'Right then, let me find the perfect options for you.',
      'Understood. I will locate the best possibilities for your journey.',
      'Certainly. Allow me to suggest some excellent choices.',
    ],
  };

  const responsePool = responses[resonance] || responses.default;
  return responsePool[Math.floor(Math.random() * responsePool.length)];
};

// Fallback to ScribeNet
const scribeNetFallback = async (_input: string) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return "I've consulted our travel archives and found reliable information for you.";
};

// Summon Miss Triv for facts
const summonMissTriv = async (input: string) => {
  await new Promise(resolve => setTimeout(resolve, 600));
  return `Miss Triv advises: ${
    input.toLowerCase().includes('fact')
      ? "The world's most peaceful destination is Bhutan, according to the Global Peace Index."
      : 'For immediate assistance, please visit our help center at HolidayGo2/support'
  }`;
};

export const ChAt = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'deepseek' | 'scribenet' | 'fallback'>('deepseek');
  const [agentTone, setAgentTone] = useState<'calm' | 'curious' | 'reassuring'>('calm');
  const [soulprint, setSoulprint] = useState<SoulprintId | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Hooks integration
  const { startListening, stopListening, transcript, isListening } = useSpeechInput();
  const { resonanceLevel } = useEmotionalResonance();
  const { reduceLoad } = useCognitiveLoad();

  const { memory, storeMemory } = useSessionMemory<{ messages: ChatMessage[] }>('ChAtSession', {
    messages: [],
  });

  // Oracle context – guarded
  const oracleRaw = OracleContext ? OracleContext() : null;
  const oracleTone: string = (oracleRaw as any)?.oracleTone ?? 'calm';

  const { registerCommand } = useVoiceNav();

  // Handle agent responses
  const handleAgentResponse = useCallback((text: string) => {
    const newMessage: ChatMessage = {
      text,
      sender: 'agent',
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, newMessage]);
  }, []);

  // Handle user messages
  const handleUserMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const newMessage: ChatMessage = {
        text: trimmed,
        sender: 'user',
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, newMessage]);
      setInputText('');
      setIsProcessing(true);

      // Reduce cognitive load while processing
      reduceLoad(0.7);

      let responsePromise: Promise<string>;
      const lower = trimmed.toLowerCase();

      if (lower.includes('fact') || lower.includes('trivia')) {
        setConnectionStatus('fallback');
        responsePromise = summonMissTriv(trimmed);
      } else {
        try {
          if (Math.random() > 0.1) {
            setConnectionStatus('deepseek');
            responsePromise = simulateDeepSeekResponse(trimmed, String(resonanceLevel));
          } else {
            setConnectionStatus('scribenet');
            responsePromise = scribeNetFallback(trimmed);
          }
        } catch {
          setConnectionStatus('fallback');
          responsePromise = summonMissTriv(trimmed);
        }
      }

      responsePromise
        .then(response => {
          handleAgentResponse(response);
          setIsProcessing(false);
          reduceLoad(0.5);
        })
        .catch(() => {
          handleAgentResponse(
            "Apologies, I'm having trouble connecting right now. Please try again or ask Miss Triv for assistance."
          );
          setIsProcessing(false);
          reduceLoad(0.5);
        });
    },
    [resonanceLevel, reduceLoad, handleAgentResponse]
  );

  // Initialize
  useEffect(() => {
    // Dyslexia-friendly styles (fire-and-forget)
    applyDyslexiaStyles(true);

    // Soulprint bootstrapping
    const sp = generateSoulprintId({});
    setSoulprint(sp);

    // Load previous session if available
    if (memory?.messages && Array.isArray(memory.messages) && memory.messages.length > 0) {
      setMessages(memory.messages);
    } else {
      // Initial greeting
      setTimeout(() => {
        handleAgentResponse("Hello, I'm Ch@, your voice companion. How may I assist with your journey today?");
      }, 1000);
    }

    // Voice commands
    registerCommand('open chat', () => setIsOpen(true));
    registerCommand('close chat', () => setIsOpen(false));
    registerCommand('help', () => handleUserMessage('I need assistance'));

    // Tone based on Oracle
    setAgentTone(oracleTone === 'calm' ? 'calm' : oracleTone === 'curious' ? 'curious' : 'reassuring');

    return () => {
      void storeMemory({ messages });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle voice input
  useEffect(() => {
    if (transcript) {
      handleUserMessage(transcript);
    }
  }, [transcript, handleUserMessage]);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleUserMessage(inputText);
  };

  // Toggle voice listening
  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Connection status color
  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'deepseek':
        return 'bg-green-500';
      case 'scribenet':
        return 'bg-amber-500';
      case 'fallback':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  // Agent tone visual class
  const getToneClass = () => {
    switch (agentTone) {
      case 'calm':
        return 'bg-blue-50 border-blue-200';
      case 'curious':
        return 'bg-amber-50 border-amber-200';
      case 'reassuring':
        return 'bg-teal-50 border-teal-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-4 rounded-full shadow-lg transition-all ${
          isOpen
            ? 'bg-blue-600 text-white'
            : isListening
            ? 'bg-amber-500 text-white animate-pulse'
            : 'bg-gray-800 text-white'
        }`}
        aria-label={isOpen ? 'Close voice companion' : 'Open voice companion'}
        aria-expanded={isOpen}
      >
        <div className="flex items-center">
          <span className="relative flex mr-2">
            {isListening && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            )}
            <span className="relative text-xl">🗣️</span>
          </span>
          <span>Ch@</span>
        </div>
      </button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-3 w-[90vw] max-w-md h-[70vh] max-h-[600px] rounded-xl shadow-2xl overflow-hidden flex flex-col">
          <EmotionalCard className={`flex-1 flex flex-col p-0 ${getToneClass()}`}>
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <GentleTitle level={2} className="mb-1">
                    Voice Companion
                  </GentleTitle>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
                    <span className="text-sm">
                      {connectionStatus === 'deepseek'
                        ? 'DeepSeek LLM'
                        : connectionStatus === 'scribenet'
                        ? 'ScribeNet Fallback'
                        : 'Miss Triv Assistance'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ResonanceIndicator size="small" />
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 text-gray-500 hover:text-gray-700"
                    aria-label="Close chat"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <DogsBodLoader task="VOICE_COMPANION" />
            <HealMonitor />
            <CaptainFailSafe />

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`max-w-[80%] rounded-xl p-4 ${
                      message.sender === 'user'
                        ? 'ml-auto bg-blue-100 border border-blue-200'
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <div className="font-medium mb-1">
                      {message.sender === 'user' ? 'You' : 'Ch@'}
                    </div>
                    <div className="whitespace-pre-wrap">{message.text}</div>
                    <div className="text-xs text-gray-500 mt-2">
                      {neurodiverseTime(message.timestamp)}
                    </div>
                  </div>
                ))}
                {isProcessing && (
                  <div className="flex items-center p-4 bg-gray-100 rounded-xl">
                    <div className="animate-pulse mr-3">💭</div>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150" />
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-300" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200">
              <form onSubmit={handleSubmit} className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    placeholder="Type or speak your request..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                    disabled={isProcessing}
                  />
                  {transcript && (
                    <div className="absolute bottom-full mb-2 left-0 right-0 bg-amber-100 text-amber-800 rounded-lg p-3 text-sm">
                      {transcript}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={toggleListening}
                  disabled={isProcessing}
                  className={`p-3 rounded-full ${
                    isListening
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                  aria-label={isListening ? 'Stop listening' : 'Start voice input'}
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
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    />
                  </svg>
                </button>
                <button
                  type="submit"
                  disabled={isProcessing || !inputText.trim()}
                  className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50"
                  aria-label="Send message"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  </svg>
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <MissTriv />
                  <span>Try saying &quot;Find calm destinations&quot; or &quot;Help with booking&quot;</span>
                </div>
                <div className="text-xs text-gray-600">
                  Soulprint: {(soulprint ?? '').slice(0, 8) || 'pending'}
                </div>
              </div>
            </div>
          </EmotionalCard>
        </div>
      )}
    </div>
  );
};

export default ChAt;
