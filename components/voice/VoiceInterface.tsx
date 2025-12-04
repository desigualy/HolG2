// components/voice/VoiceInterface.tsx

import { useState, useEffect } from 'react';
import { voiceFirstService } from '@/services/voice/voiceFirstService';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';

export const VoiceInterface = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');

  // Bridge to whatever the actual context shape is, without fighting TS
  const emotionalCtx = useEmotionalResonanceContext() as any;
  const emotionalState: string = emotionalCtx.emotionalState ?? 'neutral';
  const resonanceLevel: number = emotionalCtx.resonanceLevel ?? 0;

  useEffect(() => {
    const initVoiceService = async () => {
      try {
        await voiceFirstService.initialize();
      } catch (err) {
        console.error('Voice service init failed', err);
      }
    };

    if (typeof window !== 'undefined') {
      void initVoiceService();
    }

    return () => {
      try {
        voiceFirstService.stopListening();
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      try {
        voiceFirstService.stopListening();
      } catch (err) {
        console.error('Error stopping listening', err);
      }
      setIsListening(false);
    } else {
      voiceFirstService
        .startListening()
        .then(() => setIsListening(true))
        .catch(err => {
          console.error('Error starting listening', err);
          setIsListening(false);
        });
    }
  };

  const handleVoiceResponse = (text: string) => {
    setResponse(text);
    setTimeout(() => setResponse(''), 5000);
  };

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent).detail as {
        text?: string;
        transcript?: string;
      };

      if (detail?.text) handleVoiceResponse(detail.text);
      if (detail?.transcript) setTranscript(detail.transcript);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('voiceResponse', handler as EventListener);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('voiceResponse', handler as EventListener);
      }
    };
  }, []);

  return (
    <div
      className={`voice-interface ${
        typeof resonanceLevel === 'number' ? resonanceLevel : ''
      }`}
      data-emotional-state={emotionalState}
    >
      <button
        onClick={toggleListening}
        className={`mic-button ${isListening ? 'listening' : ''}`}
        aria-label={isListening ? 'Stop listening' : 'Start listening'}
      >
        {isListening ? '🛑' : '🎤'}
      </button>

      {transcript && (
        <div className="user-transcript">
          <strong>You:</strong> {transcript}
        </div>
      )}

      {response && (
        <div className="agent-response">
          <strong>Assistant:</strong> {response}
        </div>
      )}

      <div className="voice-controls">
        <button onClick={() => (voiceFirstService as any).adjustSpeechRate(-0.2)}>
          Slower
        </button>
        <button onClick={() => (voiceFirstService as any).adjustSpeechRate(0.2)}>
          Faster
        </button>
        <button onClick={() => voiceFirstService.cancelSpeech()}>
          Stop
        </button>
      </div>
    </div>
  );
};

export default VoiceInterface;
