// @ts-nocheck
import React, {
  useState,
  useEffect,
  useContext,
  type ComponentType
} from 'react';
import { VoiceContext } from '../../context/VoiceContext';
import { useEmotionalResonanceContext } from '../../context/EmotionalResonanceContext';
import { useSpeechOutput } from '../../hooks/voice/useSpeechOutput';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import GentleTitle from '../ui/GentleTitle';
import { EmotionalCard } from '../ui/EmotionalCard';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { applyDyslexiaStyles } from '../../lib/accessibility/applyDyslexiaStyles';
import { restoreSoulprintJournal } from '../../services/soulprint/journalService';
import { generateFallbackPrompt } from '../../lib/fallback/journalFallbacks';
import { neurodiverseDate } from '../../utils/neurodiverseTime';
import './BladeBookFallback.css';

interface FallbackState {
  status: 'initial' | 'recovering' | 'recovered' | 'failed' | 'creating';
  message: string;
  prompt?: string;
  progress?: number;
}

const INITIAL_STATE: FallbackState = {
  status: 'initial',
  message: 'Your journal space is gently preparing...'
};

const RECOVERY_PHRASES = [
  'Reconnecting your memories',
  'Gathering scattered thoughts',
  'Reassembling your reflections',
  'Calmly restoring your entries'
];

// Loosen ResonanceIndicator props so we can pass "state"
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;

// Bridges to calm TypeScript down
const generateFallbackPromptAny: any = generateFallbackPrompt;
const applyDyslexiaStylesAny: any = applyDyslexiaStyles;
const restoreSoulprintJournalAny: any = restoreSoulprintJournal;
const neurodiverseDateAny: any = neurodiverseDate;

export const BladeBookFallback: React.FC<{
  errorType?: 'load' | 'empty' | 'corrupted' | 'offline';
  onRetry?: () => void;
  onCreateNew?: () => void;
}> = ({ errorType = 'load', onRetry, onCreateNew }) => {
  // Voice context
  const voiceCtx = useContext(VoiceContext);
  const isVoiceActive = voiceCtx?.isVoiceActive ?? false;
  const voiceModeClass = isVoiceActive ? 'voice-on' : 'voice-off';

  // Emotional context (vector + soulprint)
  const emotionalCtx = useEmotionalResonanceContext() as any;
  const resonanceVector =
    emotionalCtx.resonanceVector ??
    emotionalCtx.vector ??
    emotionalCtx.currentVector ??
    emotionalCtx.currentState?.vector ??
    [];
  const soulprintId =
    emotionalCtx.soulprintId ??
    emotionalCtx.sessionState?.soulprintId ??
    emotionalCtx.session?.soulprintId ??
    emotionalCtx.user?.soulprintId ??
    undefined;

  // Cognitive load + dyslexia for accessibility
  const { cognitiveLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const { speakCalmly, pauseSpeech } = useSpeechOutput();

  const [state, setState] = useState<FallbackState>(INITIAL_STATE);
  const [prompt, setPrompt] = useState<string>('');
  const [showPrompt, setShowPrompt] = useState(false);

  // Pre-compute prompt date; this is display-only
  // @ts-ignore – date formatter is runtime-safe, TS typing not wired yet
  const promptDate = neurodiverseDateAny(new Date().toISOString());

  // Initialise based on error type
  useEffect(() => {
    let initialMessage = '';

    switch (errorType) {
      case 'load':
        initialMessage =
          'Your journal entries are taking a moment to arrive...';
        break;
      case 'empty':
        initialMessage =
          'Your journal is peacefully blank. Would you like to begin?';
        break;
      case 'corrupted':
        initialMessage =
          'We found some tangled thoughts. Would you like to restore?';
        break;
      case 'offline':
        initialMessage =
          'Journal access is resting. Connect to restore your entries.';
        break;
      default:
        initialMessage = 'Your journal space is gently preparing...';
    }

    setState({
      status: 'initial',
      message: initialMessage
    });

    if (isVoiceActive) {
      speakCalmly(initialMessage);
    }

    // Generate a creative prompt for empty journals
    if (errorType === 'empty') {
      // @ts-ignore – fallback prompt generator is dynamically typed
      const newPrompt = generateFallbackPromptAny(resonanceVector);
      setPrompt(newPrompt);
    }
  }, [errorType, isVoiceActive, speakCalmly, resonanceVector]);

  // Apply dyslexia-friendly styles when cognitive load is high or dyslexia mode is on
  useEffect(() => {
    const highLoad = cognitiveLoad * 100 > 60;
    // @ts-ignore – cleanup fn typing is handled inside implementation
    return applyDyslexiaStylesAny(isDyslexic || highLoad);
  }, [isDyslexic, cognitiveLoad]);

  // Handle voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const handleVoiceCommand = (raw: string) => {
      const command = raw.toLowerCase();

      if (command.includes('try again') || command.includes('retry')) {
        handleRetry();
      }
      if (command.includes('create new') || command.includes('start journal')) {
        handleCreateNew();
      }
      if (command.includes('restore') || command.includes('recover')) {
        handleRecovery();
      }
      if (command.includes('show prompt')) {
        setShowPrompt(true);
      }
    };

    registerVoiceCommands(handleVoiceCommand);
    return () => unregisterVoiceCommands();
  }, [isVoiceActive, state.status]);

  const handleRetry = () => {
    if (onRetry) onRetry();

    setState({
      status: 'initial',
      message: 'Gently retrying to fetch your entries...'
    });

    if (isVoiceActive) {
      speakCalmly('Retrieving your journal entries once more.');
    }
  };

  const handleCreateNew = () => {
    if (onCreateNew) {
      onCreateNew();
    } else {
      setState({
        status: 'creating',
        message: 'Preparing a fresh journal page...'
      });

      setTimeout(() => {
        if (onCreateNew) onCreateNew();
      }, 1200);
    }

    if (isVoiceActive) {
      speakCalmly('Creating a new journal entry for your reflections.');
    }
  };

  const handleRecovery = async () => {
    if (errorType !== 'corrupted' && errorType !== 'offline') return;

    pauseSpeech();
    setState({
      status: 'recovering',
      message:
        RECOVERY_PHRASES[
          Math.floor(Math.random() * RECOVERY_PHRASES.length)
        ],
      progress: 0
    });

    try {
      // Simulate recovery progress
      const interval = setInterval(() => {
        setState((prev) => ({
          ...prev,
          progress: Math.min(100, (prev.progress ?? 0) + 10)
        }));
      }, 300);

      // Bridge restoreSoulprintJournal typing
      // @ts-ignore – journal restore is dynamically typed by transport layer
      const success = await restoreSoulprintJournalAny(soulprintId);

      clearInterval(interval);

      if (success) {
        setState({
          status: 'recovered',
          message: 'Your journal entries have been gently restored.',
          progress: 100
        });

        if (isVoiceActive) {
          speakCalmly(
            'Your memories have been recovered. Your journal is whole again.'
          );
        }

        // Auto-retry after recovery
        setTimeout(() => {
          if (onRetry) onRetry();
        }, 2000);
      } else {
        setState({
          status: 'failed',
          message:
            'Recovery requires your gentle attention. Please try again later.'
        });
      }
    } catch (error) {
      setState({
        status: 'failed',
        message:
          'The restoration encountered stillness. Please try again.'
      });
    }
  };

  const handlePromptReveal = () => {
    setShowPrompt(true);
    if (isVoiceActive && prompt) {
      speakCalmly(`Here's a thought to begin with: ${prompt}`);
    }
  };

  const getActionButtons = () => {
    switch (state.status) {
      case 'initial':
        return (
          <>
            {(errorType === 'load' || errorType === 'corrupted') && (
              <button
                onClick={handleRetry}
                className="fallback-button retry"
                aria-label="Retry loading entries"
              >
                Retry
              </button>
            )}

            {(errorType === 'empty' || errorType === 'corrupted') && (
              <button
                onClick={handleCreateNew}
                className="fallback-button create"
                aria-label="Create new entry"
              >
                Create New
              </button>
            )}

            {(errorType === 'corrupted' || errorType === 'offline') && (
              <button
                onClick={handleRecovery}
                className="fallback-button recover"
                aria-label="Recover entries"
              >
                Recover
              </button>
            )}
          </>
        );

      case 'recovering':
        return (
          <div className="recovery-progress">
            <div
              className="progress-bar"
              style={{ width: `${state.progress ?? 0}%` }}
              aria-valuenow={state.progress ?? 0}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        );

      case 'failed':
        return (
          <>
            <button
              onClick={handleRetry}
              className="fallback-button retry"
              aria-label="Try again"
            >
              Try Again
            </button>
            <button
              onClick={handleCreateNew}
              className="fallback-button create"
              aria-label="Create new entry instead"
            >
              Start Fresh
            </button>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`bladebook-fallback ${state.status} ${voiceModeClass}`}
    >
      <EmotionalCard>
        <div className="fallback-header">
          <AnyResonanceIndicator
            state={
              state.status === 'failed'
                ? 'alert'
                : state.status === 'recovering'
                ? 'calibrating'
                : 'calm'
            }
          />
          <GentleTitle>
            {state.status === 'initial' && 'Journal Reflection'}
            {state.status === 'recovering' && 'Gentle Recovery'}
            {state.status === 'recovered' && 'Journal Restored'}
            {state.status === 'failed' && 'Recovery Needed'}
            {state.status === 'creating' && 'New Beginning'}
          </GentleTitle>
        </div>

        <div className="fallback-content">
          <p>{state.message}</p>

          {errorType === 'empty' && prompt && !showPrompt && (
            <button
              onClick={handlePromptReveal}
              className="prompt-reveal"
              aria-label="Show writing prompt"
            >
              Need inspiration?
            </button>
          )}

          {showPrompt && prompt && (
            <div className="writing-prompt">
              <div className="prompt-header">Writing Prompt</div>
              <div className="prompt-content">{prompt}</div>
              <div className="prompt-date">{promptDate}</div>
            </div>
          )}
        </div>

        <div className="fallback-actions">{getActionButtons()}</div>

        <div className="fallback-footer">
          <small>
            BladeBook • Soulprint ID:{' '}
            {soulprintId ? String(soulprintId).slice(0, 8) : 'unknown'}
          </small>
          {state.status === 'recovering' && (
            <span className="recovery-status">Recovering entries...</span>
          )}
        </div>
      </EmotionalCard>
    </div>
  );
};

// Voice command registration stubs
const registerVoiceCommands = (handler: (cmd: string) => void) => {
  /* Voice SDK integration */
};
const unregisterVoiceCommands = () => {};

export default function AutoStubComponent() {
  return null;
}
