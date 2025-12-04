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
import { applyDyslexiaStyles } from '../../lib/accessibility/applyDyslexiaStyles';
import { generateEmotionalTags } from '../../lib/emotional/tagGenerator';
import { saveEntryToStorage } from '../../utils/bladebookUtils';
import './BladeBookEntry.css';

interface BladeBookEntryProps {
  entry: {
    id: string;
    title: string;
    content: string;
    createdAt: string;
    updatedAt?: string;
    emotionalState?: string;
    resonanceScore?: number;
    tags?: string[];
  };
  onUpdate: (updatedEntry: any) => void;
  onDelete: (entryId: string) => void;
  viewMode?: 'compact' | 'expanded' | 'full';
}

const EMOTIONAL_PALETTE = {
  calm: { bg: 'rgba(200, 230, 255, 0.15)', border: 'rgba(100, 170, 255, 0.3)' },
  reflective: { bg: 'rgba(230, 240, 180, 0.15)', border: 'rgba(180, 200, 100, 0.3)' },
  energetic: { bg: 'rgba(255, 200, 200, 0.15)', border: 'rgba(255, 120, 120, 0.3)' },
  contemplative: { bg: 'rgba(200, 220, 255, 0.15)', border: 'rgba(140, 170, 255, 0.3)' },
  overwhelmed: { bg: 'rgba(255, 220, 180, 0.15)', border: 'rgba(255, 170, 100, 0.3)' }
} as const;

type EmotionalStateKey = keyof typeof EMOTIONAL_PALETTE;

// Loosen EmotionalCard props so we can pass "intensity" etc.
const AnyEmotionalCard = EmotionalCard as ComponentType<any>;
// Loosen ResonanceIndicator props so we can pass "state"
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;

export const BladeBookEntry: React.FC<BladeBookEntryProps> = ({
  entry,
  onUpdate,
  onDelete,
  viewMode = 'expanded'
}) => {
  // Voice context
  const voiceCtx = useContext(VoiceContext);
  const isVoiceActive = voiceCtx?.isVoiceActive ?? false;
  const voiceModeClass = isVoiceActive ? 'voice-on' : 'voice-off';

  // Emotional context (vector, etc.)
  const emotionalCtx = useEmotionalResonanceContext() as any;
  const resonanceVector =
    emotionalCtx.resonanceVector ??
    emotionalCtx.vector ??
    emotionalCtx.currentVector ??
    emotionalCtx.currentState?.vector ??
    [];

  // Accessibility / cognitive context
  const { cognitiveLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const { startListening, stopListening, transcript } = useSpeechInput();
  const { speakCalmly } = useSpeechOutput();

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(entry.title);
  const [content, setContent] = useState(entry.content);
  const [tags, setTags] = useState(entry.tags || []);
  const [emotionalState, setEmotionalState] = useState<EmotionalStateKey>(
    (entry.emotionalState as EmotionalStateKey) || 'calm'
  );
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  const contentRef = useRef<HTMLDivElement>(null);
  const editFormRef = useRef<HTMLFormElement>(null);

  // Auto-save when voice transcript updates
  useEffect(() => {
    if (isEditing && transcript) {
      setContent((prev) => prev + ' ' + transcript);
    }
  }, [transcript, isEditing]);

  // Generate emotional tags when content changes
  useEffect(() => {
    if (content.length > 50 && !isEditing) {
      const newTags = generateEmotionalTags(content, resonanceVector);
      setTags((prev) => [...new Set([...prev, ...newTags])]);
    }
  }, [content, isEditing, resonanceVector]);

  // Apply dyslexia-friendly styles when cognitive load is high or dyslexia mode is on
  useEffect(() => {
    const highLoad = cognitiveLoad * 100 > 60;
    return applyDyslexiaStyles(isDyslexic || highLoad);
  }, [isDyslexic, cognitiveLoad]);

  // Voice command handling
  useEffect(() => {
    if (!isVoiceActive) return;

    const handleVoiceCommand = (command: string) => {
      const lower = command.toLowerCase();

      if (lower.includes('edit entry')) {
        handleEdit();
      }
      if (lower.includes('delete entry')) {
        setIsConfirmingDelete(true);
      }
      if (lower.includes('read entry')) {
        readEntryAloud();
      }
      if (lower.includes('stop reading')) {
        stopReading();
      }
      if (lower.includes('save entry') && isEditing) {
        handleSave();
      }
      if (lower.includes('cancel edit') && isEditing) {
        handleCancel();
      }
      if (lower.includes('add tag')) {
        const newTag = lower.replace('add tag', '').trim();
        if (newTag) handleAddTag(newTag);
      }
    };

    registerVoiceCommands(handleVoiceCommand);
    return () => unregisterVoiceCommands();
  }, [isVoiceActive, isEditing, title, content, tags, emotionalState]);

  // Save entry to local storage periodically while editing
  useEffect(() => {
    if (!isEditing) return;

    const saveInterval = setInterval(() => {
      saveEntryToStorage({
        ...entry,
        title,
        content,
        tags,
        emotionalState
      });
    }, 30000);

    return () => clearInterval(saveInterval);
  }, [isEditing, entry, title, content, tags, emotionalState]);

  const handleEdit = () => {
    setIsEditing(true);
    if (isVoiceActive) {
      speakCalmly('Editing mode activated. You can now modify your journal entry.');
    }
  };

  const handleSave = () => {
    const updatedEntry = {
      ...entry,
      title,
      content,
      tags,
      emotionalState,
      updatedAt: new Date().toISOString(),
      resonanceScore: typeof resonanceVector[0] === 'number' ? resonanceVector[0] : entry.resonanceScore
    };

    onUpdate(updatedEntry);
    setIsEditing(false);

    if (isVoiceActive) {
      speakCalmly('Your journal entry has been saved.');
    }
  };

  const handleCancel = () => {
    setTitle(entry.title);
    setContent(entry.content);
    setTags(entry.tags || []);
    setEmotionalState((entry.emotionalState as EmotionalStateKey) || 'calm');
    setIsEditing(false);

    if (isVoiceActive) {
      speakCalmly('Editing cancelled. Original entry restored.');
    }
  };

  const handleAddTag = (tag: string) => {
    if (tag && !tags.includes(tag)) {
      setTags((prev) => [...prev, tag]);
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleVoiceInput = () => {
    if (!isVoiceActive) return;

    // Toggle start/stop based on whether we're already listening
    if (transcript) {
      stopListening();
    } else {
      startListening();
    }
    setIsSpeaking(false);
  };

  const readEntryAloud = () => {
    if (isVoiceActive) {
      speakCalmly(
        `Entry titled: ${title}. Dated ${neurodiverseDate(entry.createdAt)}. ${content}`
      );
      setIsSpeaking(true);
    }
  };

  const stopReading = () => {
    if (isVoiceActive) {
      // Convention: calling speakCalmly with empty text can be used as a stop signal
      speakCalmly('');
      setIsSpeaking(false);
    }
  };

  const generateTagSuggestions = () => {
    if (content.length > 20) {
      const suggestions = generateEmotionalTags(content, resonanceVector);
      setSuggestedTags(suggestions);
    }
  };

  const handleEmotionalStateChange = (state: EmotionalStateKey) => {
    setEmotionalState(state);
    if (isVoiceActive) {
      speakCalmly(`Emotional state set to ${state}`);
    }
  };

  if (viewMode === 'compact') {
    return (
      <AnyEmotionalCard
        intensity={0.2}
        className="bladebook-entry compact"
        style={{
          background:
            EMOTIONAL_PALETTE[emotionalState]?.bg ||
            'rgba(240, 240, 240, 0.15)',
          borderColor:
            EMOTIONAL_PALETTE[emotionalState]?.border ||
            'rgba(200, 200, 200, 0.3)'
        }}
      >
        <div className="entry-header">
          <h3 className="entry-title">{entry.title}</h3>
          <span className="entry-date">
            {neurodiverseDate(entry.createdAt)}
          </span>
        </div>
        <div className="entry-tags">
          {entry.tags?.slice(0, 3).map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </AnyEmotionalCard>
    );
  }

  if (isEditing) {
    return (
      <form
        ref={editFormRef}
        className={`bladebook-entry edit ${voiceModeClass}`}
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
      >
        <div className="edit-header">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="edit-title"
            placeholder="Entry title"
            aria-label="Entry title"
          />

          <div className="emotional-state-selector">
            <label>Emotional State:</label>
            <select
              value={emotionalState}
              onChange={(e) =>
                handleEmotionalStateChange(
                  e.target.value as EmotionalStateKey
                )
              }
              aria-label="Select emotional state"
            >
              <option value="calm">Calm</option>
              <option value="reflective">Reflective</option>
              <option value="energetic">Energetic</option>
              <option value="contemplative">Contemplative</option>
              <option value="overwhelmed">Overwhelmed</option>
            </select>
          </div>
        </div>

        <div className="edit-content-container">
          <div
            ref={contentRef}
            className="edit-content"
            contentEditable
            suppressContentEditableWarning
            onInput={(e) =>
              setContent(e.currentTarget.textContent || '')
            }
            aria-label="Journal content"
          >
            {content}
          </div>

          {isVoiceActive && (
            <button
              type="button"
              className={`voice-input-button ${
                transcript ? 'recording' : ''
              }`}
              onClick={handleVoiceInput}
              aria-label={
                transcript ? 'Stop voice input' : 'Start voice input'
              }
            >
              {transcript ? '● Recording...' : '🎤 Voice Input'}
            </button>
          )}
        </div>

        <div className="edit-tags-container">
          <div className="current-tags">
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
                className={`tag-suggestion ${
                  tags.includes(tag) ? 'added' : ''
                }`}
                onClick={() => handleAddTag(tag)}
                aria-label={`Add tag ${tag}`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="edit-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={handleCancel}
            aria-label="Cancel editing"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="save-button"
            aria-label="Save entry"
          >
            Save Entry
          </button>
        </div>
      </form>
    );
  }

  return (
    <AnyEmotionalCard
      intensity={0.3}
      className={`bladebook-entry ${viewMode} ${voiceModeClass}`}
      style={{
        background:
          EMOTIONAL_PALETTE[emotionalState]?.bg ||
          'rgba(240, 240, 240, 0.15)',
        borderColor:
          EMOTIONAL_PALETTE[emotionalState]?.border ||
          'rgba(200, 200, 200, 0.3)'
      }}
    >
      <div className="entry-header">
        <div className="header-left">
          <AnyResonanceIndicator state={emotionalState} />
          <GentleTitle>{entry.title}</GentleTitle>
          <span className="entry-date">
            {neurodiverseDate(entry.createdAt)}
            {entry.updatedAt &&
              ` (edited ${neurodiverseDate(entry.updatedAt)})`}
          </span>
        </div>

        <div className="entry-actions">
          {isVoiceActive && !isSpeaking && (
            <button
              onClick={readEntryAloud}
              className="voice-button"
              aria-label="Read entry aloud"
            >
              🔊 Read
            </button>
          )}

          {isVoiceActive && isSpeaking && (
            <button
              onClick={stopReading}
              className="voice-button"
              aria-label="Stop reading"
            >
              ⏹️ Stop
            </button>
          )}

          <button
            onClick={handleEdit}
            className="edit-button"
            aria-label="Edit entry"
          >
            ✏️
          </button>

          <button
            onClick={() => setIsConfirmingDelete(true)}
            className="delete-button"
            aria-label="Delete entry"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="entry-content">
        {content.split('\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {entry.tags && entry.tags.length > 0 && (
        <div className="entry-tags">
          {entry.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      )}

      {isConfirmingDelete && (
        <div className="delete-confirmation">
          <p>Are you sure you want to delete this entry?</p>
          <div className="confirmation-actions">
            <button
              onClick={() => setIsConfirmingDelete(false)}
              className="cancel-button"
              aria-label="Cancel deletion"
            >
              Cancel
            </button>
            <button
              onClick={() => onDelete(entry.id)}
              className="confirm-button"
              aria-label="Confirm deletion"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </AnyEmotionalCard>
  );
};

// Voice command stubs
const registerVoiceCommands = (handler: (cmd: string) => void) => {
  /* Voice SDK integration */
};
const unregisterVoiceCommands = () => {};

export default function AutoStubComponent() {
  return null;
}
