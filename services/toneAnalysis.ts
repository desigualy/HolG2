// services/toneAnalysis.ts

// Local structural type – decoupled from '@/types/tone'
export interface ToneIntervention {
  id: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical' | 'neutral';
  needsAdjustment: boolean;
  harmonyScore: number;
  detectedIssues: string[];
}

// Tone analysis - in a real system this would use NLP models
export const analyzeTone = async (message: string): Promise<ToneIntervention> => {
  // Simulate analysis delay
  await new Promise(resolve => setTimeout(resolve, 1200));

  // Basic tone detection
  const lowerMessage = message.toLowerCase();
  let severity: ToneIntervention['severity'] = 'neutral';
  let needsAdjustment = false;
  let harmonyScore = 85; // Base score

  // Detect negative tone indicators
  const negativeWords = ['hate', 'stupid', 'idiot', 'fail', 'worthless', 'useless', 'never', 'worst'];
  const criticalWords = ['kill', 'die', 'fire', 'sue', 'quit', 'disgusting', 'horrible'];

  const foundNegative = negativeWords.some(word => lowerMessage.includes(word));
  const foundCritical = criticalWords.some(word => lowerMessage.includes(word));

  if (foundCritical) {
    severity = 'critical';
    needsAdjustment = true;
    harmonyScore = 30;
  } else if (foundNegative) {
    severity = 'high';
    needsAdjustment = true;
    harmonyScore = 50;
  } else if (message.length > 200) {
    severity = 'medium';
    needsAdjustment = true;
    harmonyScore = 70;
  } else if (message.includes('!')) {
    const exclamationCount = (message.match(/!/g) || []).length;
    if (exclamationCount > 2) {
      severity = 'low';
      needsAdjustment = true;
      harmonyScore = 75;
    }
  }

  return {
    id: `tone-${Date.now()}`,
    message,
    severity,
    needsAdjustment,
    harmonyScore,
    detectedIssues: foundCritical
      ? criticalWords.filter(w => lowerMessage.includes(w))
      : foundNegative
      ? negativeWords.filter(w => lowerMessage.includes(w))
      : [],
  };
};

// Tone adjustment - rewrites for dignity and clarity
export const applyToneAdjustment = async (
  message: string,
  intervention: ToneIntervention
): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));

  let adjusted = message;

  if (intervention.severity === 'critical') {
    // Replace critical phrases
    adjusted = adjusted.replace(/\b(kill|die)\b/gi, 'address concerns about');
    adjusted = adjusted.replace(/\b(fire|sue)\b/gi, 'reconsider our relationship with');
    adjusted = adjusted.replace(/\b(disgusting|horrible)\b/gi, 'concerning');
  }

  if (intervention.severity === 'high' || intervention.severity === 'medium') {
    // Soften negative phrases
    adjusted = adjusted.replace(/\bhate\b/gi, 'strongly dislike');
    adjusted = adjusted.replace(/\bstupid|idiot\b/gi, 'unwise');
    adjusted = adjusted.replace(/\bfail\b/gi, 'did not succeed');
    adjusted = adjusted.replace(/\bworthless|useless\b/gi, 'needs improvement');

    // Reduce absolutes
    adjusted = adjusted.replace(/\bnever\b/gi, 'rarely');
    adjusted = adjusted.replace(/\balways\b/gi, 'often');
  }

  // General improvements
  adjusted = adjusted.replace(/\bI think\b/gi, 'I believe');
  adjusted = adjusted.replace(/\byou should\b/gi, 'consider');
  adjusted = adjusted.replace(/\byou must\b/gi, 'it would be beneficial to');

  // Remove excessive punctuation
  adjusted = adjusted.replace(/!{2,}/g, '!');

  return adjusted;
};

// Emergency protocol
export const escalateToSuperAdmin = async (reason: string) => {
  // Simulate escalation process
  await new Promise(resolve => setTimeout(resolve, 1500));

  // In a real system, this would send actual notifications
  return {
    success: true,
    message: `Emergency escalation initiated for: ${reason}`,
  };
};
