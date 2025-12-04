// hooks/emotional/useEmotionalMonitor.ts
import { useEffect, useCallback } from 'react';
import { useHealContext } from '@/context/HealContext';
import { detectEmotionalState } from '@/services/emotionalDetection';

export const useEmotionalMonitor = () => {
  const { addDistress } = useHealContext();

  useEffect(() => {
    const monitor = setInterval(async () => {
      try {
        const emotionalState = await detectEmotionalState();
        if (emotionalState.intensity > 5) {
          addDistress(emotionalState);
        }
      } catch (error) {
        console.error('Emotional monitoring failed', error);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(monitor);
  }, [addDistress]);

  return {
    triggerDistress: addDistress
  };
};