// components/voice/index.tsx

import React from "react";
import VoiceRecognition from "./VoiceRecognition";
import VoiceStatus from "./VoiceStatus";
import ScottishVoice from "./ScottishVoice";
import Transcript from "./Transcript";
import VoiceNavigation from "./VoiceNavigation";
import VoiceVisualizer from "./VoiceVisualizer";

export {
  VoiceRecognition,
  VoiceStatus,
  ScottishVoice,
  Transcript,
  VoiceNavigation,
  VoiceVisualizer
};

/**
 * Generic voice shell – safe default if used as a component.
 * Renders status + recognition UI together.
 */
export function VoiceShell() {
  return (
    <>
      <VoiceStatus />
      <VoiceRecognition />
    </>
  );
}

export default VoiceShell;
