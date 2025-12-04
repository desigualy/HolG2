import React, { useState, useEffect, useRef, useContext, type ComponentType } from 'react';
import { VoiceContext } from '../../context/VoiceContext';
import { useEmotionalResonanceContext } from '../../context/EmotionalResonanceContext';
import { useSpeechInput } from '../../hooks/voice/useSpeechInput';
import { useSpeechOutput } from '../../hooks/voice/useSpeechOutput';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import GentleTitle from '../ui/GentleTitle';
import { EmotionalCard } from '../ui/EmotionalCard';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { neurodiverseDate } from '../../utils/neurodiverseTime';
import { generateEmotionalTags } from '../../lib/emotional/tagGenerator';
import { applyDyslexiaStyles } from '../../lib/accessibility/applyDyslexiaStyles';
import { saveEntryToStorage } from '../../utils/bladebookUtils';
import './BladeBookForm.css';

interface BladeBookFormProps {
  initialEntry?: {
    id?: string;
    title?: string;
    content?: string;
    emotionalState?: string;
    tags?: string[];
    createdAt?: string;
  };
  onSave: (entry: any) => void;
  onCancel?: () => void;
  focusMode?: boolean;
}

const EMOTIONAL_STATES = [
  { id: 'calm', label: 'Calm', color: 'rgba(200, 230, 255, 0.2)' },
  { id: 'reflective', label: 'Reflective', color: 'rgba(230, 240, 180, 0.2)' },
  { id: 'energetic', label: 'Energetic', color: 'rgba(255, 200, 200, 0.2)' },
  { id: 'contemplative', label: 'Contemplative', color: 'rgba(200, 220, 255, 0.2)' },
  { id: 'overwhelmed', label: 'Overwhelmed', color: 'rgba(255, 220, 180, 0.2)' }
];

const AUTO_SAVE_INTERVAL = 30000; // 30 seconds

// Loosen ResonanceIndicator props locally so we can pass "state"
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;

export const BladeBookForm: React.FC<BladeBookFormProps> = ({
  initialEntry = {},
  onSave,
  onCancel,
  focusMode = false
}) => {
  // Voice context – optional guard
  const voiceCtx = useContext(VoiceContext);
  const isVoiceActive = voiceCtx?.isVoiceActive ?? false;
  const voiceModeClass = isVoiceActive ? 'voice-on' : 'voice-off';

  // Emotional resonance – normalise into vector
  const emotionalCtx = useEmotionalResonanceContext() as any;
  const resonanceVector =
    emotionalCtx.resonanceVector ??
    emotionalCtx.vector ??
    emotionalCtx.currentVector ??
    emotionalCtx.currentState?.vector ??
    [];

  // Cognitive load + dyslexia
  const { cognitiveLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const { startListening, stopListening, transcript, isListening } =
    useSpeechInput();
  const { speakCalmly, pauseSpeech } = useSpeechOutput();

  const [title, setTitle] = useState(initialEntry.title || '');
  const [content, setContent] = useState(initialEntry.content || '');
  const [emotionalState, setEmotionalState] = useState(
    initialEntry.emotionalState || 'calm'
  );
  const [tags, setTags] = useState<string[]>(initialEntry.tags || []);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);
  const draftKey = useRef(
    initialEntry.id ? `bladebook_draft_${initialEntry.id}` : `bladebook_draft_${Date.now()}`
  );

  // Initialize draft from storage or initial entry
  useEffect(() => {
    const savedDraft =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(draftKey.current)
        : null;

    if (savedDraft) {
      try {
        const draftData = JSON.parse(savedDraft);
        setTitle(draftData.title);
        setContent(draftData.content);
        setEmotionalState(draftData.emotionalState);
        setTags(draftData.tags);
      } catch (e) {
        console.error('Draft parse error', e);
      }
    }

    autoSaveTimer.current = setInterval(handleAutoSave, AUTO_SAVE_INTERVAL);

    return () => {
      if (autoSaveTimer.current) clearInterval(autoSaveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply dyslexia-friendly styles when cognitive load is high or dyslexia mode is on
  useEffect(() => {
    const highLoad = cognitiveLoad * 100 > 60;
    return applyDyslexiaStyles(isDyslexic || highLoad);
  }, [isDyslexic, cognitiveLoad]);

  // Handle voice transcript updates
  useEffect(() => {
    if (!transcript) return;

    if (document.activeElement === contentRef.current) {
      setContent((prev) => (prev ? `${prev} ${transcript}` : transcript));
    } else {
      setTitle((prev) => (prev ? `${prev} ${transcript}` : transcript));
    }
  }, [transcript]);

  // Generate tag suggestions when content changes
  useEffect(() => {
    if (content.length > 100 && !isProcessing) {
      const newTags = generateEmotionalTags(content, resonanceVector);
      setSuggestedTags(newTags.filter((tag) => !tags.includes(tag)));
    }
  }, [content, tags, isProcessing, resonanceVector]);

  // Voice command handling
  useEffect(() => {
    if (!isVoiceActive) return;

    const handleVoiceCommand = (raw: string) => {
      const command = raw.toLowerCase();

      if (command.includes('save entry') || command.includes('save journal')) {
        handleSubmit();
      }
      if (command.includes('cancel') || command.includes('discard')) {
        handleCancel();
      }
      if (
        command.includes('start recording') ||
        command.includes('begin speaking')
      ) {
        handleVoiceInput();
      }
      if (
        command.includes('stop recording') ||
        command.includes('end speaking')
      ) {
        stopListening();
      }
      if (command.includes('add tag')) {
        const tagName = raw.replace(/add tag/i, '').trim();
        if (tagName) handleAddTag(tagName);
      }
      if (command.includes('emotional state')) {
        const stateMatch = EMOTIONAL_STATES.find((state) =>
          command.includes(state.id)
        );
        if (stateMatch) handleEmotionalStateChange(stateMatch.id);
      }
    };

    registerVoiceCommands(handleVoiceCommand);
    return () => unregisterVoiceCommands();
  }, [isVoiceActive, stopListening]);

  const handleAutoSave = () => {
    if (typeof window === 'undefined') return;

    const draftData = {
      title,
      content,
      emotionalState,
      tags,
      savedAt: new Date().toISOString()
    };

    window.localStorage.setItem(draftKey.current, JSON.stringify(draftData));
    setIsDraftSaved(true);
    setLastSaved(new Date());

    if (isVoiceActive) {
      speakCalmly('Your thoughts have been gently saved.');
    }

    setTimeout(() => setIsDraftSaved(false), 3000);
  };

  const handleVoiceInput = () => {
    pauseSpeech();
    startListening();
  };

  const handleAddTag = (tag: string) => {
    if (tag && !tags.includes(tag)) {
      setTags((prev) => [...prev, tag]);
      setSuggestedTags((prev) => prev.filter((t) => t !== tag));

      if (isVoiceActive) {
        speakCalmly(`Added tag: ${tag}`);
      }
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleEmotionalStateChange = (state: string) => {
    setEmotionalState(state);

    if (isVoiceActive) {
      const stateLabel =
        EMOTIONAL_STATES.find((s) => s.id === state)?.label || state;
      speakCalmly(`Emotional state set to ${stateLabel}`);
    }
  };

  const generateTagSuggestions = () => {
    const newTags = generateEmotionalTags(content, resonanceVector);
    setSuggestedTags(newTags.filter((tag) => !tags.includes(tag)));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setIsProcessing(true);
    pauseSpeech();

    try {
      // Ensure a proper id for the entry (TS: id must be string)
      const id =
        initialEntry.id ??
        `blade_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const createdAt =
        initialEntry.createdAt ?? new Date().toISOString();

      const newEntry = {
        ...initialEntry,
        id,
        title: title.trim(),
        content: content.trim(),
        emotionalState,
        tags,
        resonanceScore: resonanceVector[0],
        createdAt,
        updatedAt: new Date().toISOString()
      };

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(draftKey.current);
      }

      saveEntryToStorage(newEntry);
      onSave(newEntry);

      if (isVoiceActive) {
        speakCalmly('Your journal entry has been saved.');
      }
    } catch (error) {
      console.error('Entry save failed', error);
      if (isVoiceActive) {
        speakCalmly(
          'Saving encountered a gentle hiccup. Please try again.'
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    pauseSpeech();

    if (title || content) {
      if (isVoiceActive) {
        speakCalmly(
          'You have unsaved thoughts. Would you like to save before leaving?'
        );
      }

      const confirmLeave = window.confirm(
        'You have unsaved thoughts. Save before leaving?'
      );
      if (confirmLeave) {
        handleSubmit();
        return;
      }
    }

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(draftKey.current);
    }

    if (onCancel) onCancel();
  };

  const handleContentInput = (e: React.FormEvent<HTMLDivElement>) => {
    setContent(e.currentTarget.textContent || '');
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  const currentStateColor =
    EMOTIONAL_STATES.find((s) => s.id === emotionalState)?.color;

  return (
    <form
      className={`bladebook-form ${voiceModeClass} ${
        focusMode ? 'focus-mode' : ''
      }`}
      onSubmit={handleSubmit}
      aria-label="Journal entry form"
    >
      <div style={{ backgroundColor: currentStateColor }}>
        <EmotionalCard>
          <div className="form-header">
            <GentleTitle>
              {initialEntry?.id ? 'Edit Journal Entry' : 'New Journal Entry'}
            </GentleTitle>
            <AnyResonanceIndicator state={emotionalState} />
          </div>

          <div className="form-group">
            <label htmlFor="entry-title" className="form-label">
              Title
            </label>
            <input
              id="entry-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
              placeholder="Entry title"
              aria-label="Journal entry title"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Your Thoughts</label>
            <div
              ref={contentRef}
              className="form-content"
              contentEditable
              suppressContentEditableWarning
              onInput={handleContentInput}
              onPaste={handlePaste}
              aria-label="Journal content"
              role="textbox"
              tabIndex={0}
            >
              {content}
            </div>

            {isVoiceActive && (
              <button
                type="button"
                className={`voice-input-button ${
                  isListening ? 'recording' : ''
                }`}
                onClick={handleVoiceInput}
                aria-label={
                  isListening ? 'Stop voice input' : 'Start voice input'
                }
              >
                {isListening ? '● Recording...' : '🎤 Voice Input'}
              </button>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Emotional State</label>
            <div className="emotional-state-selector">
              {EMOTIONAL_STATES.map((state) => (
                <button
                  key={state.id}
                  type="button"
                  className={`state-button ${
                    emotionalState === state.id ? 'active' : ''
                  }`}
                  onClick={() => handleEmotionalStateChange(state.id)}
                  aria-label={`Set emotional state to ${state.label}`}
                  aria-pressed={emotionalState === state.id}
                >
                  {state.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <div className="tags-container">
              <div className="selected-tags">
                {tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      aria-label={`Remove tag ${tag}`}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              <div className="tag-suggestions">
                <button
                  type="button"
                  onClick={generateTagSuggestions}
                  className="suggest-tags"
                  aria-label="Suggest emotional tags"
                >
                  Suggest Tags
                </button>

                {suggestedTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="tag-suggestion"
                    onClick={() => handleAddTag(tag)}
                    aria-label={`Add tag ${tag}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="form-footer">
            <div className="draft-status">
              {isDraftSaved && lastSaved && (
                <span className="draft-saved">
                  Draft saved{' '}
                  {neurodiverseDate(lastSaved.toISOString(), 'time')}
                </span>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={handleCancel}
                aria-label="Cancel journal entry"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="save-button"
                aria-label="Save journal entry"
                disabled={isProcessing || (!title && !content)}
              >
                {isProcessing ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </div>
        </EmotionalCard>
      </div>
    </form>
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
