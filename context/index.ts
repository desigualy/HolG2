// context/index.ts
// Central hook-style export hub for core contexts.
//
// These names are used like hooks throughout the codebase:
//   const { resonanceLevel } = EmotionalResonanceContext();
//   const { cognitiveLoad } = CognitiveLoadContext();
//   const { user } = SessionContext();
//   const { isVoiceActive } = VoiceContext();
//   const { isDarkMode } = ThemeContext();
//
// Internally they delegate to the actual context hooks.

export {
  useEmotionalResonanceContext as EmotionalResonanceContext,
} from './EmotionalResonanceContext';

export {
  useCognitiveLoad as CognitiveLoadContext,
} from '@/hooks/cognitive/useCognitiveLoad';

export {
  useSession as SessionContext,
  type SessionContextValue,
  type SessionData,
  type SessionStatus,
} from './SessionContext';

export {
  useVoiceContext as VoiceContext,
} from './VoiceContext';

export {
  useAgentEngine as AgentEngineContext,
} from './AgentEngineContext';

export {
  useTheme as ThemeContext,
} from './ThemeContext';

// Default export kept as a no-op function for legacy imports.
const __noop = (..._args: any[]): null => null;
export default __noop;
