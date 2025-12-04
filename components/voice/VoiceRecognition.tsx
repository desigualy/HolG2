// components/voice/VoiceRecognition.tsx
'use client';

// components/Voice/VoiceRecognition.tsx
import React, { 
  useState, 
  useEffect, 
  useContext, 
  useRef,
  useCallback
} from 'react';
import { 
  EmotionalResonanceContext, 
  VoiceContext, 
  CognitiveLoadContext,
  ThemeContext
} from '@/context';
import { useDyslexiaFont } from '@/hooks/accessibility';
import { applyEmotionalStyling } from '@/lib/emotional';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { SOULPRINT_SAFE } from '@/lib/soulprint/constants';
import { FiMic, FiMicOff, FiX, FiCheck, FiHelpCircle } from 'react-icons/fi';

const VoiceRecognition: React.FC = () => {
  // Emotional resonance context (wrapped to avoid TS ServerContext noise)
  const emotionalCtx = (useContext(EmotionalResonanceContext as any) || {}) as any;
  const resonanceLevel: number = emotionalCtx.resonanceLevel ?? 0;
  const emotionalState: string = emotionalCtx.emotionalState ?? 'neutral';

  // Voice context
  const voiceCtx = (useContext(VoiceContext as any) || {}) as any;
  const isVoiceActive: boolean = voiceCtx.isVoiceActive ?? false;
  const setVoiceActive: (active: boolean) => void =
    voiceCtx.setVoiceActive ?? (() => {});
  const registerVoiceCommands: (cmds: Record<string, () => void>) => void =
    voiceCtx.registerVoiceCommands ?? (() => {});
  const unregisterCommand: (command: string) => void =
    voiceCtx.unregisterCommand ?? (() => {});
  const currentCommand: string | null = voiceCtx.currentCommand ?? null;

  // Cognitive load context
  const cognitiveCtx = (useContext(CognitiveLoadContext as any) || {}) as any;
  const cognitiveLoad: number = cognitiveCtx.cognitiveLoad ?? 0;

  // Theme context
  const themeCtx = (useContext(ThemeContext as any) || {}) as any;
  const theme: string = themeCtx.theme ?? 'dark';

  const { dyslexiaFontEnabled } = useDyslexiaFont();
  
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [recognitionError, setRecognitionError] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [processing, setProcessing] = useState(false);
  
  const recognitionRef = useRef<any | null>(null);
  const silenceTimer = useRef<NodeJS.Timeout | null>(null);
  const processingTimer = useRef<NodeJS.Timeout | null>(null);

  // Toggle voice activation
  const toggleVoice = useCallback(() => {
    if (cognitiveLoad > 85) return;
    
    setVoiceActive(!isVoiceActive);
    if (!isVoiceActive) {
      setShowHelp(true);
      setTimeout(() => setShowHelp(false), 5000);
    }
  }, [isVoiceActive, setVoiceActive, cognitiveLoad]);

  // Start listening
  const startListening = useCallback(() => {
    if (cognitiveLoad > 85 || !isVoiceActive || !recognitionRef.current) {
      return;
    }
    
    try {
      setRecognitionError('');
      recognitionRef.current.start();
    } catch (error) {
      console.error('Error starting recognition:', error);
      setRecognitionError('Could not start microphone. Please check permissions.');
    }
  }, [isVoiceActive, cognitiveLoad]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    setTranscript('');
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
  }, []);

  // Handle recognized command
  const handleCommand = useCallback((command: string) => {
    if (!command.trim() || cognitiveLoad > 90) return;
    
    setProcessing(true);
    
    // Simulate processing with cognitive load delay
    const delay = cognitiveLoad > 70 ? 1200 : 600;
    processingTimer.current = setTimeout(() => {
      // Here you would normally match the command to registered commands
      // For this component, we'll just show the command
      setProcessing(false);
    }, delay);
  }, [cognitiveLoad]);
  
  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!('webkitSpeechRecognition' in window)) {
      setRecognitionError('Voice recognition not supported in this browser');
      return;
    }
    
    const SpeechRecognitionCtor: any = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionCtor();
    recognitionRef.current = recognition;
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    recognition.onstart = () => {
      setIsListening(true);
      setRecognitionError('');
    };
    
    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const final = event.results[i][0].transcript;
          setFinalTranscript(prev => prev + ' ' + final);
          setTranscript('');
          handleCommand(final);
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      setTranscript(interim);
      
      // Reset silence timer on new input
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      silenceTimer.current = setTimeout(() => {
        if (isListening) stopListening();
      }, cognitiveLoad > 70 ? 4000 : 2500);
    };
    
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setRecognitionError(
        event.error === 'not-allowed' 
          ? 'Microphone access denied. Please enable in browser settings.' 
          : `Voice error: ${event.error}`
      );
      stopListening();
    };
    
    recognition.onend = () => {
      setIsListening(false);
      setTranscript('');
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
    };
    
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      if (processingTimer.current) clearTimeout(processingTimer.current);
    };
  }, [cognitiveLoad, isListening, stopListening, handleCommand]);
  
  // Register voice commands for this component
  useEffect(() => {
    if (!isVoiceActive) return;
    
    const commands: Record<string, () => void> = {
      'start listening': startListening,
      'stop listening': stopListening,
      'activate voice': () => setVoiceActive(true),
      'deactivate voice': () => setVoiceActive(false),
      'show help': () => setShowHelp(true),
      'hide help': () => setShowHelp(false)
    };
    
    registerVoiceCommands(commands);
    
    return () => {
      Object.keys(commands).forEach(command => unregisterCommand(command));
    };
  }, [
    isVoiceActive,
    startListening,
    stopListening,
    setVoiceActive,
    registerVoiceCommands,
    unregisterCommand
  ]);
  
  // Auto-start listening when voice is activated
  useEffect(() => {
    if (isVoiceActive && !isListening) {
      startListening();
    } else if (!isVoiceActive && isListening) {
      stopListening();
    }
  }, [isVoiceActive, isListening, startListening, stopListening]);
  
  // Emotional styling
  const containerStyle = applyEmotionalStyling(emotionalState, {
    base: 'fixed bottom-4 right-4 z-50 transition-all duration-500 ease-soft',
    resonanceLevel,
    theme: theme === 'light' ? 'light' : 'dark',
  });
  
  const buttonStyle = applyEmotionalStyling(emotionalState, {
    base: 'rounded-full p-3 shadow-lg flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2',
    resonanceLevel,
    theme: theme === 'light' ? 'light' : 'dark',
  });
  
  // Skip rendering during extreme cognitive load
  if (cognitiveLoad > 95) {
    return null;
  }
  
  return (
    <div 
      className={`${containerStyle} ${dyslexiaFontEnabled ? 'font-dyslexia' : 'font-sans'}`}
      data-soulprint={SOULPRINT_SAFE}
      data-neurotime={neurodiverseTime()}
    >
      {/* Help panel */}
      {showHelp && (
        <div className="absolute bottom-full right-0 mb-3 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="p-4 bg-blue-50">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Voice Help</h3>
              <button 
                onClick={() => setShowHelp(false)}
                className="p-1 rounded-full hover:bg-gray-100"
                aria-label="Close help"
              >
                <FiX />
              </button>
            </div>
          </div>
          <div className="p-4">
            <p className="mb-3">Try saying commands like:</p>
            <ul className="space-y-2">
              <li className="flex items-start">
                <span className="bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center mr-2 flex-shrink-0">1</span>
                <span>"Search for hotels in Paris"</span>
              </li>
              <li className="flex items-start">
                <span className="bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center mr-2 flex-shrink-0">2</span>
                <span>"Show my bookings"</span>
              </li>
              <li className="flex items-start">
                <span className="bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center mr-2 flex-shrink-0">3</span>
                <span>"What's next in my itinerary?"</span>
              </li>
            </ul>
            <div className="mt-4 pt-3 border-t border-gray-200 text-sm text-gray-600">
              <p>Voice is automatically paused during high cognitive load.</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Recognition feedback */}
      {(isListening || transcript) && (
        <div className="absolute bottom-full right-0 mb-3 w-80 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse mr-2"></div>
              <span>Listening...</span>
              <button 
                onClick={stopListening}
                className="ml-auto text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full flex items-center"
              >
                <FiX className="mr-1" /> Stop
              </button>
            </div>
          </div>
          <div className="p-4">
            {processing ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-t-2 border-blue-500 rounded-full animate-spin mr-2"></div>
                <span>Processing your request...</span>
              </div>
            ) : (
              <>
                {transcript && (
                  <p className="text-gray-600 mb-1">
                    {emotionalTruncate(transcript, { maxLength: 80 })}
                  </p>
                )}
                {finalTranscript && (
                  <p className="font-medium">
                    <FiCheck className="inline-block text-green-500 mr-1" />
                    {emotionalTruncate(finalTranscript, { maxLength: 100 })}
                  </p>
                )}
                {currentCommand && (
                  <div className="mt-2 p-2 bg-green-50 rounded-lg border border-green-200 text-sm">
                    <span className="font-medium">Executed:</span> {currentCommand}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
      
      {/* Error display */}
      {recognitionError && (
        <div className="absolute bottom-full right-0 mb-3 w-80 bg-white rounded-xl shadow-lg border border-red-200 overflow-hidden">
          <div className="p-4 bg-red-50">
            <div className="flex items-center">
              <span className="font-medium text-red-800">Voice Error</span>
              <button 
                onClick={() => setRecognitionError('')}
                className="ml-auto p-1 rounded-full hover:bg-red-100"
                aria-label="Close error"
              >
                <FiX className="text-red-600" />
              </button>
            </div>
          </div>
          <div className="p-4">
            <p className="text-red-600">{recognitionError}</p>
            {recognitionError.includes('denied') && (
              <p className="mt-2 text-sm">
                Please check your browser settings to enable microphone access.
              </p>
            )}
          </div>
        </div>
      )}
      
      {/* Main voice button */}
      <button
        onClick={toggleVoice}
        className={`${buttonStyle} ${
          isVoiceActive 
            ? cognitiveLoad > 85 
              ? 'bg-gray-300 text-gray-500' 
              : isListening 
                ? 'bg-red-500 text-white focus:ring-red-300' 
                : 'bg-blue-500 text-white focus:ring-blue-300'
            : 'bg-gray-200 text-gray-600 hover:bg-gray-300 focus:ring-gray-300'
        } ${
          cognitiveLoad > 85 ? 'w-12 h-12' : 'w-14 h-14'
        }`}
        aria-label={isVoiceActive ? "Deactivate voice control" : "Activate voice control"}
        disabled={cognitiveLoad > 85}
      >
        {isVoiceActive ? (
          isListening ? (
            <div className="relative">
              <FiMic className="text-xl" />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
            </div>
          ) : (
            <FiMicOff className="text-xl" />
          )
        ) : (
          <FiMic className="text-xl" />
        )}
      </button>
      
      {/* Help button */}
      {isVoiceActive && cognitiveLoad <= 85 && (
        <button
          onClick={() => setShowHelp(!showHelp)}
          className={`${buttonStyle} mt-3 bg-white text-gray-600 hover:bg-gray-100 focus:ring-gray-300 ${
            cognitiveLoad > 70 ? 'w-10 h-10' : 'w-11 h-11'
          }`}
          aria-label={showHelp ? "Hide voice help" : "Show voice help"}
        >
          <FiHelpCircle className={cognitiveLoad > 70 ? 'text-lg' : 'text-xl'} />
        </button>
      )}
    </div>
  );
};

export default VoiceRecognition;
