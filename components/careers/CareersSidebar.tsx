import React, {
  useState,
  useEffect,
  useContext,
  useCallback,
  type ComponentType
} from 'react';
import { VoiceContext } from '../../context/VoiceContext';
import { useEmotionalResonanceContext } from '../../context/EmotionalResonanceContext';
import { useSpeechOutput } from '../../hooks/voice/useSpeechOutput';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { applyDyslexiaStyles } from '../../lib/accessibility/applyDyslexiaStyles';
import { generateCareerPathSuggestions } from '../../lib/career/pathGenerator';
import './CareersSidebar.css';

// Local UI-facing category shape – keeps us decoupled from whatever
// value-based "CareerCategory" is exporting in ../../types/career
interface UICareerCategory {
  id: string;
  name: string;
  jobCount: number;
  description: string;
  skills: string[];
  icon?: string;
}

interface CareersSidebarProps {
  categories: UICareerCategory[];
  activeCategory: string | null;
  onCategorySelect: (categoryId: string) => void;
  onPathSuggestion?: (path: string) => void;
}

const CAREER_RESONANCE_THRESHOLD = 0.65;

// Loosen prop typing locally so we can pass custom "state"/"size"
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;

export const CareersSidebar: React.FC<CareersSidebarProps> = ({
  categories,
  activeCategory,
  onCategorySelect,
  onPathSuggestion
}) => {
  // Voice context is optional – guard it
  const voiceCtx = useContext(VoiceContext);
  const isVoiceActive = voiceCtx?.isVoiceActive ?? false;
  const voiceModeClass = isVoiceActive ? 'voice-on' : 'voice-off';

  // Emotional resonance – normalise into a vector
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

  const { speakCalmly } = useSpeechOutput();

  const [suggestedPaths, setSuggestedPaths] = useState<string[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  // Apply dyslexia-friendly styles when cognitive load is high or dyslexia mode is on
  useEffect(() => {
    const highLoad = cognitiveLoad * 100 > 60;
    return applyDyslexiaStyles(isDyslexic || highLoad);
  }, [isDyslexic, cognitiveLoad]);

  // Generate career path suggestions based on emotional resonance
  useEffect(() => {
    if (resonanceVector[1] > CAREER_RESONANCE_THRESHOLD) {
      const paths = generateCareerPathSuggestions(resonanceVector);
      setSuggestedPaths(paths);

      if (isVoiceActive) {
        speakCalmly(
          'Your emotional resonance suggests these career paths might be fulfilling.'
        );
      }
    }
  }, [resonanceVector, isVoiceActive, speakCalmly]);

  // ---------------- Core callbacks (declare BEFORE effect that uses them) ----------------

  const handleCategorySelect = useCallback(
    (categoryId: string) => {
      onCategorySelect(categoryId);

      if (expandedCategory === categoryId) {
        setExpandedCategory(null);
      } else {
        setExpandedCategory(categoryId);
      }

      if (isVoiceActive) {
        const category = categories.find((c) => c.id === categoryId);
        if (category) {
          speakCalmly(`Showing ${category.name} careers.`);
        }
      }
    },
    [onCategorySelect, expandedCategory, categories, isVoiceActive, speakCalmly]
  );

  const handleSuggestPaths = useCallback(() => {
    setIsSuggesting(true);
    const paths = generateCareerPathSuggestions(resonanceVector);
    setSuggestedPaths(paths);

    if (isVoiceActive) {
      speakCalmly(
        'Based on your emotional resonance, you might find fulfillment in these paths: ' +
          paths.join(', ')
      );
    }

    if (onPathSuggestion && paths[0]) {
      onPathSuggestion(paths[0]);
    }

    setTimeout(() => setIsSuggesting(false), 5000);
  }, [resonanceVector, isVoiceActive, onPathSuggestion, speakCalmly]);

  // ---------------- Voice command wiring (after callbacks) ----------------

  // Handle voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const handleVoiceCommand = (command: string) => {
      const lower = command.toLowerCase();

      if (lower.includes('explore career')) {
        const categoryMatch = categories.find((cat) =>
          lower.includes(cat.name.toLowerCase())
        );
        if (categoryMatch) {
          handleCategorySelect(categoryMatch.id);
        }
      }

      if (lower.includes('suggest paths') || lower.includes('what careers')) {
        handleSuggestPaths();
      }

      if (lower.includes('show all')) {
        setExpandedCategory(null);
      }

      if (lower.includes('expand') || lower.includes('details')) {
        const categoryMatch = categories.find((cat) =>
          lower.includes(cat.name.toLowerCase())
        );
        if (categoryMatch) {
          setExpandedCategory(categoryMatch.id);
        }
      }
    };

    registerVoiceCommands(handleVoiceCommand);
    return () => unregisterVoiceCommands();
  }, [isVoiceActive, categories, handleCategorySelect, handleSuggestPaths]);

  const renderCategory = (category: UICareerCategory) => {
    const isActive = activeCategory === category.id;
    const isExpanded = expandedCategory === category.id;

    return (
      <div
        key={category.id}
        className={`career-category ${isActive ? 'active' : ''}`}
        aria-expanded={isExpanded}
        aria-current={isActive ? 'page' : undefined}
      >
        <button
          className="category-header"
          onClick={() => handleCategorySelect(category.id)}
          aria-label={`Explore ${category.name} careers`}
        >
          <div className="category-icon">{category.icon || '💼'}</div>
          <div className="category-info">
            <h3>{category.name}</h3>
            <span className="job-count">{category.jobCount} positions</span>
          </div>
          <div className="category-indicator">
            {isActive && (
              <AnyResonanceIndicator state="active" size="small" />
            )}
          </div>
        </button>

        {isExpanded && (
          <div className="category-details">
            <p>{category.description}</p>
            <div className="category-tags">
              {category.skills.map((skill: string) => (
                <span key={skill} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`careers-sidebar ${voiceModeClass}`}>
      <div className="sidebar-header">
        <GentleTitle>Career Paths</GentleTitle>
        <AnyResonanceIndicator
          state={
            resonanceVector[1] > CAREER_RESONANCE_THRESHOLD
              ? 'calibrating'
              : 'calm'
          }
        />
      </div>

      <div className="categories-list">
        {categories.map((category) => renderCategory(category))}
      </div>

      {(suggestedPaths.length > 0 || isSuggesting) && (
        <div className="path-suggestions">
          <h3>Suggested Paths</h3>

          {isSuggesting ? (
            <div className="suggesting-loader">
              <div className="resonance-pulse"></div>
              <p>Aligning with your emotional resonance...</p>
            </div>
          ) : (
            <ul>
              {suggestedPaths.map((path, index) => (
                <li key={index}>
                  <button
                    onClick={() => onPathSuggestion && onPathSuggestion(path)}
                    aria-label={`Explore ${path} careers`}
                  >
                    {path}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            onClick={handleSuggestPaths}
            className="refresh-suggestions"
            aria-label="Refresh suggestions"
          >
            Refresh Suggestions
          </button>
        </div>
      )}

      <div className="sidebar-footer">
        <button
          onClick={handleSuggestPaths}
          className="suggest-button"
          aria-label="Get career suggestions"
        >
          {isSuggesting ? 'Aligning...' : 'Suggest Paths For Me'}
        </button>
      </div>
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
