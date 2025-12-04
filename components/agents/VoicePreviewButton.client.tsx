"use client";

import React, { useCallback, useState } from "react";

export interface VoicePreviewButtonProps {
  sampleText: string;
  voiceName?: string;
  className?: string;
}

/**
 * Simple client-side voice preview using the Web Speech API (where available).
 * Falls back gracefully if speech synthesis is not supported.
 */
const VoicePreviewButton: React.FC<VoicePreviewButtonProps> = ({
  sampleText,
  voiceName,
  className = "",
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = useCallback(() => {
    setError(null);

    if (typeof window === "undefined" || typeof window.speechSynthesis === "undefined") {
      setError("Voice preview is not available in this environment.");
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(sampleText);
      if (voiceName) {
        const voices = window.speechSynthesis.getVoices();
        const match = voices.find((v) => v.name === voiceName);
        if (match) utterance.voice = match;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        setError("Voice preview failed.");
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsSpeaking(false);
      setError("Voice preview failed.");
    }
  }, [sampleText, voiceName]);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center rounded-md border px-3 py-1.5 text-sm font-medium"
      >
        {isSpeaking ? "Playing…" : "Preview voice"}
      </button>
      {error && (
        <p className="mt-1 text-xs text-destructive" role="status">
          {error}
        </p>
      )}
    </div>
  );
};

export default VoicePreviewButton;
