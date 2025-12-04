// components/Forum/PostThreadForm.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useTrollScan } from '@/hooks/useTrollScan';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { CalmSection, EmotionalCard } from '../ui';
import GentleTitle from '../ui/GentleTitle';
import Troll from '@/agents/Troll';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPaperPlane,
  faSpinner,
  faExclamationTriangle,
  faCheckCircle,
  faVolumeUp,
  faKeyboard,
} from '@fortawesome/free-solid-svg-icons';

const MAX_TITLE_LENGTH = 120;
const MAX_CONTENT_LENGTH = 1200;

interface PostThreadFormProps {
  onSuccess?: () => void;
  defaultCategory?: string;
  voiceMode?: boolean;
}

const PostThreadForm: React.FC<PostThreadFormProps> = ({
  onSuccess,
  defaultCategory = 'general',
  voiceMode = false,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();

  // useVoiceNav returns: { isVoiceActive, setIsVoiceActive, registerCommand, unregisterCommand, processCommand }
  const { isVoiceActive, registerCommand, unregisterCommand } = useVoiceNav();

  // TrollScan – cast to any so we can safely use initiateScan / trollFlags
  const trollScan = useTrollScan() as any;
  const initiateScan: ((content: string[]) => void) | undefined =
    trollScan?.initiateScan;
  const trollFlags: Record<string, any> = trollScan?.trollFlags ?? {};

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [trollWarning, setTrollWarning] = useState(false);
  const [isVoiceComposing, setIsVoiceComposing] = useState(voiceMode);

  const titleRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  const categories = [
    { id: 'general', name: 'General Travel' },
    { id: 'questions', name: 'Questions' },
    { id: 'stories', name: 'Travel Stories' },
    { id: 'advice', name: 'Advice Seeking' },
    { id: 'grouptrips', name: 'Group Trips' },
    { id: 'accessibility', name: 'Accessible Travel' },
  ];

  // Calculate emotional tone score (simplified)
  const emotionalToneScore = Math.min(
    0.9,
    Math.max(0.1, currentResonance * 0.7 + 0.3),
  );

  // Initialize voice commands
  useEffect(() => {
    if (!registerCommand || !unregisterCommand) return;

    const commands: Record<string, () => void> = {
      'focus title': () => titleRef.current?.focus(),
      'focus content': () => contentRef.current?.focus(),
      'submit post': () => {
        // fire submit without event
        handleSubmit();
      },
      'cancel post': () => {
        const w = window as any;
        if (w.confirmGently) {
          w.confirmGently(
            'Discard your post?',
            'Your thoughts will not be saved.',
            resetForm,
          );
        } else {
          resetForm();
        }
      },
    };

    Object.entries(commands).forEach(([name, handler]) => {
      registerCommand(name, handler);
    });

    return () => {
      Object.keys(commands).forEach(name => {
        unregisterCommand(name);
      });
    };
  }, [registerCommand, unregisterCommand]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value.slice(0, MAX_TITLE_LENGTH));
    setSubmitError(null);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value.slice(0, MAX_CONTENT_LENGTH);
    setContent(value);
    setSubmitError(null);

    // Initiate Troll scan when content reaches certain length
    if (value.length > 40 && initiateScan) {
      initiateScan([value]);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory(defaultCategory);
    setSubmitError(null);
    setSubmitSuccess(false);
    setTrollWarning(false);
  };

  const validateForm = (): boolean => {
    if (!title.trim()) {
      setSubmitError(
        'A gentle title helps others understand your thoughts',
      );
      titleRef.current?.focus();
      return false;
    }

    if (title.trim().length < 8) {
      setSubmitError('Please make your title a bit more descriptive');
      titleRef.current?.focus();
      return false;
    }

    if (!content.trim() || content.trim().length < 30) {
      setSubmitError('Please share a bit more so others can understand');
      contentRef.current?.focus();
      return false;
    }

    return true;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!validateForm()) return;

    // Check for Troll flags
    const flag = trollFlags[content];
    if (flag?.severity > 0.6) {
      setTrollWarning(true);
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      // Simulate API call to submit post
      await new Promise(resolve => setTimeout(resolve, 1200));

      // Emotional resonance success threshold
      const successThreshold = 0.65;
      if (emotionalToneScore < successThreshold) {
        throw new Error(
          `Your resonance is low (${Math.round(
            emotionalToneScore * 100,
          )}%). Please try again when feeling more centered.`,
        );
      }

      // Success
      setSubmitSuccess(true);
      if (onSuccess) setTimeout(onSuccess, 1800);

      // Reset form after success
      setTimeout(() => {
        resetForm();
        setIsSubmitting(false);
      }, 2000);
    } catch (err) {
      setSubmitError(
        typeof err === 'string'
          ? err
          : err instanceof Error
          ? err.message
          : 'A gentle error occurred. Please try again.',
      );
      setIsSubmitting(false);
    }
  };

  const getTrollWarningMessage = () => {
    const flag = trollFlags[content];
    if (!flag) return null;

    const trollLevel = flag.severity;
    const TrollHelpers = Troll as any;

    if (trollLevel > 0.8 && typeof TrollHelpers?.generateHardWarning === 'function') {
      return TrollHelpers.generateHardWarning();
    }
    if (trollLevel > 0.6 && typeof TrollHelpers?.generateSoftWarning === 'function') {
      return TrollHelpers.generateSoftWarning();
    }

    return (
      flag.message ??
      'This thought has been gently flagged by our community guardians.'
    );
  };

  const handleVoiceComposeToggle = () => {
    setIsVoiceComposing(!isVoiceComposing);
    if (!isVoiceComposing) {
      setTimeout(() => {
        contentRef.current?.focus();
      }, 300);
    }
  };

  const TrollHelpers = Troll as any;

  return (
    <div
      className="pb-6"
      data-emotional-tone={emotionalToneScore}
    >
      <CalmSection
        title="Share your thoughts"
        aria-labelledby="post-thread-heading"
      >
        <div className="flex items-center mb-6">
          <div id="post-thread-heading">
            <GentleTitle level={2}>
              Share Your Thoughts
            </GentleTitle>
          </div>
          <div
            className="ml-3 w-3 h-3 rounded-full"
            style={{
              backgroundColor: `hsl(${Math.round(
                emotionalToneScore * 120,
              )}, 70%, 45%)`,
            }}
            aria-label={`Emotional resonance level: ${Math.round(
              emotionalToneScore * 100,
            )}%`}
          />
        </div>

        {submitSuccess ? (
          <EmotionalCard
            variant={'success' as any}
            className="mb-6"
          >
            <div className="flex items-start">
              <FontAwesomeIcon
                icon={faCheckCircle}
                className="text-green-500 text-xl mt-1 mr-3"
              />
              <div>
                <GentleTitle level={3} className="text-green-800">
                  Thought Shared Gently
                </GentleTitle>
                <p className={`${fontClass} text-green-700`}>
                  Your voice has been added to the community. Thank you for
                  sharing.
                </p>
              </div>
            </div>
          </EmotionalCard>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {submitError && (
              <EmotionalCard
                variant={'error' as any}
                className="mb-4"
              >
                <div className="flex items-start">
                  <FontAwesomeIcon
                    icon={faExclamationTriangle}
                    className="text-amber-500 text-xl mt-1 mr-3"
                  />
                  <p className={`${fontClass} text-amber-700`}>
                    {submitError}
                  </p>
                </div>
              </EmotionalCard>
            )}

            {trollWarning && trollFlags[content] && (
              <EmotionalCard
                variant={'warning' as any}
                className="mb-4"
              >
                <div className="flex items-start">
                  <FontAwesomeIcon
                    icon={faExclamationTriangle}
                    className="text-amber-500 text-xl mt-1 mr-3"
                  />
                  <div>
                    <GentleTitle
                      level={3}
                      className="text-amber-800"
                    >
                      Gentle Guidance
                    </GentleTitle>
                    <p className={`${fontClass} text-amber-700`}>
                      {getTrollWarningMessage()}
                    </p>
                    <div className="flex gap-3 mt-3">
                      <button
                        type="button"
                        onClick={() => setTrollWarning(false)}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors"
                      >
                        Revise Thought
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTrollWarning(false);
                          handleSubmit();
                        }}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      >
                        Share Anyway
                      </button>
                    </div>
                  </div>
                </div>
              </EmotionalCard>
            )}

            <div className="space-y-2">
              <label
                htmlFor="post-title"
                className={`block ${fontClass} text-gray-700 font-medium`}
              >
                Gentle Title
              </label>
              <input
                id="post-title"
                ref={titleRef}
                type="text"
                value={title}
                onChange={handleTitleChange}
                maxLength={MAX_TITLE_LENGTH}
                disabled={isSubmitting}
                className={`w-full px-4 py-3 rounded-lg border ${
                  trollFlags[title]
                    ? 'border-amber-300 bg-amber-50'
                    : 'border-gray-300'
                } focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-colors ${fontClass}`}
                aria-describedby="title-help"
                aria-invalid={!!submitError}
                placeholder="A descriptive yet gentle title..."
              />
              <div className="flex justify-between">
                <span
                  id="title-help"
                  className={`text-sm ${
                    trollFlags[title]
                      ? 'text-amber-600'
                      : 'text-gray-500'
                  } ${fontClass}`}
                >
                  {trollFlags[title] &&
                  typeof TrollHelpers?.generateTitleWarning === 'function'
                    ? TrollHelpers.generateTitleWarning(title)
                    : 'Clear titles help community members'}
                </span>
                <span className="text-sm text-gray-500">
                  {title.length}/{MAX_TITLE_LENGTH}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="post-content"
                  className={`block ${fontClass} text-gray-700 font-medium`}
                >
                  Your Thoughts
                </label>
                <button
                  type="button"
                  onClick={handleVoiceComposeToggle}
                  className={`flex items-center text-sm px-3 py-1 rounded-full ${
                    isVoiceComposing
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  } transition-colors`}
                  aria-pressed={isVoiceComposing}
                >
                  <FontAwesomeIcon
                    icon={isVoiceComposing ? faVolumeUp : faKeyboard}
                    className="mr-1"
                  />
                  {isVoiceComposing ? 'Voice Active' : 'Use Voice'}
                </button>
              </div>

              {isVoiceComposing ? (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className={`${fontClass} text-blue-700 mb-3`}>
                    <FontAwesomeIcon
                      icon={faVolumeUp}
                      className="mr-2"
                    />
                    Speak your thoughts now. We&apos;ll listen gently...
                  </p>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-2 animate-pulse"></div>
                    <p className={`${fontClass} text-blue-700`}>
                      Listening with care...
                    </p>
                  </div>
                </div>
              ) : (
                <textarea
                  id="post-content"
                  ref={contentRef}
                  value={content}
                  onChange={handleContentChange}
                  maxLength={MAX_CONTENT_LENGTH}
                  disabled={isSubmitting}
                  rows={6}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    trollFlags[content]
                      ? 'border-amber-300 bg-amber-50'
                      : 'border-gray-300'
                  } focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-colors ${fontClass}`}
                  aria-describedby="content-help"
                  aria-invalid={!!submitError}
                  placeholder="Share your travel experiences, questions, or gentle advice..."
                />
              )}

              <div className="flex justify-between">
                <span
                  id="content-help"
                  className={`text-sm ${
                    trollFlags[content]
                      ? 'text-amber-600'
                      : 'text-gray-500'
                  } ${fontClass}`}
                >
                  {trollFlags[content] &&
                  typeof TrollHelpers?.generateContentWarning === 'function'
                    ? TrollHelpers.generateContentWarning(content)
                    : 'Your words matter. Share with kindness.'}
                </span>
                <span className="text-sm text-gray-500">
                  {content.length}/{MAX_CONTENT_LENGTH}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="post-category"
                className={`block ${fontClass} text-gray-700 font-medium`}
              >
                Conversation Space
              </label>
              <select
                id="post-category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                disabled={isSubmitting}
                className={`w-full px-4 py-3 rounded-lg border border-gray-300 bg-white ${
                  isSubmitting ? 'text-gray-400' : ''
                } focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-colors ${fontClass}`}
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <p className={`text-sm text-gray-500 ${fontClass}`}>
                Choose where your thoughts will resonate best
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-6 py-3 rounded-lg flex items-center ${
                  isSubmitting
                    ? 'bg-blue-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                } text-white transition-colors`}
              >
                {isSubmitting ? (
                  <>
                    <FontAwesomeIcon
                      icon={faSpinner}
                      spin
                      className="mr-2"
                    />
                    Sharing Gently...
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon
                      icon={faPaperPlane}
                      className="mr-2"
                    />
                    Share with Community
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={isSubmitting}
                className="px-6 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
              >
                Clear Thoughts
              </button>
            </div>

            {isVoiceActive && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className={`${fontClass} text-blue-700 text-sm`}>
                  <strong>Voice Help:</strong> Say &quot;focus title&quot;,
                  &quot;focus content&quot;, &quot;submit post&quot;, or
                  &quot;cancel post&quot;
                </p>
              </div>
            )}
          </form>
        )}
      </CalmSection>
    </div>
  );
};

export default PostThreadForm;
