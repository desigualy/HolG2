// components/tone/ToneMonitor.tsx
import React, { useEffect } from 'react';
import { useMissTrivContext, type ToneIntervention as MissTrivToneIntervention } from '@/context/MissTrivContext';
import { analyzeTone, type ToneIntervention as ServiceToneIntervention } from '@/services/toneAnalysis';

interface ToneMonitorProps {
  messages: string[];
  onIntervention?: (intervention: MissTrivToneIntervention) => void;
}

const ToneMonitor: React.FC<ToneMonitorProps> = ({ messages, onIntervention }) => {
  const { addIntervention, setHarmonyScore } = useMissTrivContext();

  useEffect(() => {
    const monitorMessages = async () => {
      for (const message of messages) {
        try {
          const analysis: ServiceToneIntervention = await analyzeTone(message);

          // Harmony score – context expects a plain number, not a functional updater
          setHarmonyScore(analysis.harmonyScore);

          // Normalize severity so it fits MissTriv's ToneSeverity (no "critical")
          const normalized: MissTrivToneIntervention = {
            ...analysis,
            severity:
              analysis.severity === 'critical'
                ? 'high'
                : (analysis.severity as MissTrivToneIntervention['severity']),
          };

          if (analysis.needsAdjustment) {
            addIntervention(normalized);
            onIntervention?.(normalized);
          }
        } catch (error) {
          console.error('Tone monitoring failed', error);
        }
      }
    };

    if (messages.length > 0) {
      monitorMessages();
    }
  }, [messages, addIntervention, setHarmonyScore, onIntervention]);

  return null;
};

export default ToneMonitor;
