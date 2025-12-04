'use client';

// hooks/accessibility/useVoiceControl.ts
import { useContext, useCallback, useState, useEffect } from 'react';
import { VoiceContext } from '@/context/VoiceContext';

export const useVoiceControl = () => {
  const ctx = useContext(VoiceContext);

  if (!ctx) {
    throw new Error('useVoiceControl must be used within a VoiceProvider');
  }

  const {
    registerVoiceCommand,
    unregisterVoiceCommand,
    isVoiceActive,
    setIsVoiceActive,
  } = ctx;

  const [isActive, setIsActive] = useState<boolean>(isVoiceActive);

  useEffect(() => {
    setIsActive(isVoiceActive);
  }, [isVoiceActive]);

  const enableVoice = useCallback(() => {
    setIsVoiceActive(true);
    setIsActive(true);
  }, [setIsVoiceActive]);

  const disableVoice = useCallback(() => {
    setIsVoiceActive(false);
    setIsActive(false);
  }, [setIsVoiceActive]);

  const registerCommand = useCallback(
    (command: string, callback: () => void) => {
      registerVoiceCommand(command, callback);
      return () => unregisterVoiceCommand(command);
    },
    [registerVoiceCommand, unregisterVoiceCommand],
  );

  return {
    registerVoiceCommand: registerCommand,
    unregisterVoiceCommand,
    isVoiceActive: isActive,
    enableVoice,
    disableVoice,
  };
};
