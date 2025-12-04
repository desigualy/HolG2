// utils/agentEventValidator.ts

// Local structural type for agent events used by this validator
export interface AgentEvent {
  type: string;
  // Emotion-state change events
  previousState?: string;
  newState?: string;
  // Resonance shift events
  from?: string;
  to?: string;
  // Troll detection events
  confidence?: number;
  // Allow extra payload fields without complaining
  [key: string]: any;
}

export const validateAgentEvent = (event: AgentEvent): boolean => {
  // Type-specific validation
  switch (event.type) {
    case 'emotion-state-change':
      return (
        typeof event.previousState === 'string' &&
        typeof event.newState === 'string' &&
        isValidEmotionState(event.previousState) &&
        isValidEmotionState(event.newState)
      );

    case 'resonance-shift':
      return (
        typeof event.from === 'string' &&
        typeof event.to === 'string' &&
        isValidResonanceLevel(event.from) &&
        isValidResonanceLevel(event.to)
      );

    case 'troll-detection':
      return (
        typeof event.confidence === 'number' &&
        event.confidence >= 0 &&
        event.confidence <= 1
      );

    // Add other event validations as needed
    default:
      return true;
  }
};

const isValidEmotionState = (state: string): boolean => {
  return ['calm', 'content', 'alert', 'fatigue', 'overload'].includes(state);
};

const isValidResonanceLevel = (level: string): boolean => {
  return ['alpha', 'beta', 'gamma', 'delta'].includes(level);
};
