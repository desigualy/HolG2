// components/voice/VoiceControl.tsx
'use client';

import React, { useContext } from 'react';
import { VoiceContext } from '@/context/VoiceContext';

// Icon set – using react-icons to avoid missing components
import { FiMic, FiHelpCircle, FiFileText } from 'react-icons/fi';

const MicIcon = () => <FiMic className="text-xl" />;
const HelpIcon = () => <FiHelpCircle className="text-lg" />;
const TranscriptIcon = () => <FiFileText className="text-lg" />;

const VoiceControl = () => {
  // Wrap context to avoid ServerContextJSONValue TS noise
  const voiceCtx = (useContext(VoiceContext as any) || {}) as any;

  const {
    isListening = false,
    showHelp = false,
    showTranscript = false,
    toggleListening = () => {},
    toggleHelp = () => {},
    toggleTranscript = () => {},
  } = voiceCtx;

  return (
    <div className="voice-control-bar flex items-center gap-4 p-3 bg-white shadow rounded-full text-gray-800">
      {/* Microphone toggle */}
      <button
        className={`voice-trigger p-3 rounded-full transition ${
          isListening ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'
        }`}
        onClick={toggleListening}
        aria-label={isListening ? 'Stop listening' : 'Start listening'}
      >
        <MicIcon />
      </button>

      {/* Status text */}
      <div className="voice-status text-sm font-medium min-w-[100px]">
        {isListening ? 'Listening…' : 'Tap to speak'}
      </div>

      {/* Help commands toggle */}
      <button
        className={`voice-help-toggle flex items-center gap-1 text-sm px-3 py-2 rounded-full border transition ${
          showHelp ? 'bg-blue-100 border-blue-400' : 'bg-gray-100 border-gray-300'
        }`}
        onClick={toggleHelp}
        aria-pressed={showHelp}
      >
        <HelpIcon /> <span>Commands</span>
      </button>

      {/* Transcript toggle */}
      <button
        className={`voice-help-toggle flex items-center gap-1 text-sm px-3 py-2 rounded-full border transition ${
          showTranscript ? 'bg-purple-100 border-purple-400' : 'bg-gray-100 border-gray-300'
        }`}
        onClick={toggleTranscript}
        aria-pressed={showTranscript}
      >
        <TranscriptIcon /> <span>Transcript</span>
      </button>
    </div>
  );
};

export default VoiceControl;
