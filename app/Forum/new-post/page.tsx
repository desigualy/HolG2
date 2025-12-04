// app/Forum/new-post/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceStatus from '@/components/voice/VoiceStatus';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import CalmSection from '@/components/ui/CalmSection';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { EmotionalState } from '@/utils/time';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type TopicCategory =
  | 'Destinations'
  | 'Accessibility'
  | 'Group Trips'
  | 'Neurodiversity'
  | 'Mental Health'
  | 'Community'
  | 'Agents'
  | 'VoiceFirst'
  | 'Deals'
  | 'Off-grid';

interface DraftData {
  title: string;
  category: TopicCategory | '';
  content: string;
  tags: string;
  emotionalTone:
    | 'calm'
    | 'concerned'
    | 'excited'
    | 'venting'
    | 'support'
    | '';
}

// -----------------------------------------------------------------------------
// Draft helpers
// -----------------------------------------------------------------------------

const saveDraft = (key: string, data: DraftData) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`forum-draft-${key}`, JSON.stringify(data));
  } catch {
    // swallow storage errors
  }
};

const getDraft = (key: string): DraftData | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`forum-draft-${key}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

// helper to satisfy
const CATEGORY_OPTIONS: TopicCategory[] = [
  'Destinations',
  'Accessibility',
  'Group Trips',
  'Neurodiversity',
  'Mental Health',
  'Community',
  'Agents',
  'VoiceFirst',
  'Deals',
  'Off-grid',
];

const EMOTIONAL_TONES: DraftData['emotionalTone'][] = [
  'calm',
  'concerned',
  'excited',
  'venting',
  'support',
];

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

const ForumNewPostPage = () => {
  const router = useRouter();
  const { resonanceLevel, emotionalState } = useEmotionalResonance() as {
    resonanceLevel: number;
    emotionalState: EmotionalState;
  };
  const voice = useVoiceProcessing() as any;
  const { reduceLoad } = useCognitiveLoad();

  const [draftKey] = useState<string>('new-topic');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TopicCategory | ''>('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [emotionalTone, setEmotionalTone] =
    useState<DraftData['emotionalTone']>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasErrors, setHasErrors] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>(
    'idle'
  );

  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const timings = getNeurodiverseTimings({
    baseDelay: 350,
    cognitiveLoad: 0.5,
    isSensitiveMode: true,
  });

  useEffect(() => {
    applyDyslexiaStyles();
  }, []);

  useEffect(() => {
    const existingDraft = getDraft(draftKey);
    if (existingDraft) {
      setTitle(existingDraft.title);
      setCategory(existingDraft.category);
      setContent(existingDraft.content);
      setTags(existingDraft.tags);
      setEmotionalTone(existingDraft.emotionalTone);
    }
  }, [draftKey]);

  useEffect(() => {
    const data: DraftData = {
      title,
      category,
      content,
      tags,
      emotionalTone,
    };
    saveDraft(draftKey, data);
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      setSaveStatus('saved');
    }, 600);
    return () => clearTimeout(timer);
  }, [draftKey, title, category, content, tags, emotionalTone]);

  useEffect(() => {
    if (resonanceLevel > 0.8) {
      reduceLoad('forum-new-post');
    }
  }, [resonanceLevel, reduceLoad]);

  useEffect(() => {
    if (!voice) return;

    voice.registerVoiceCommand?.('start new topic', () => {
      contentRef.current?.focus();
    });

    voice.registerVoiceCommand?.('read my draft', () => {
      const summary = emotionalTruncate(content, {
        maxLength: 240,
        emotionalState,
      });
      voice.speak(
        `Here is a gentle summary of your draft: ${summary}. You are allowed to take your time.`
      );
    });

    voice.registerVoiceCommand?.('submit topic', () => {
      handleSubmit();
    });
  }, [voice, content, emotionalState]);

  const validate = (): boolean => {
    if (!title.trim() || !category || !content.trim()) {
      setHasErrors(true);
      return false;
    }
    setHasErrors(false);
    return true;
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    setSaveStatus('saving');

    try {
      // In production, this will call the forum service to create a new thread
      await new Promise((resolve) =>
        setTimeout(resolve, timings.actionDelay || 1000)
      );

      setIsSubmitting(false);
      setSaveStatus('saved');

      // Clear draft on success
      saveDraft(draftKey, {
        title: '',
        category: '' as any,
        content: '',
        tags: '',
        emotionalTone: '' as any,
      });

      router.push('/Forum');
    } catch {
      setIsSubmitting(false);
      setSaveStatus('idle');
      setHasErrors(true);
    }
  };

  const tagList = tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

  const truncatedPreview = emotionalTruncate(content, {
    maxLength: 240,
    emotionalState,
  });

  return (
    <div className="min-h-screen bg-soft-page">
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-10">
        <div className="flex flex-col md:flex-row md:items-start gap-6 mb-8">
          <div className="flex-1">
            <GentleTitle className="mb-2">
              Start a new emotionally-aware topic
            </GentleTitle>
            <p className="text-soft-foreground max-w-2xl text-sm md:text-base">
              Use this space to share questions, stories, or routes that might
              help other travelers who move through the world with sensitive
              nervous systems, busy brains, or layered histories.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <ResonanceIndicator
              resonanceLevel={resonanceLevel}
              label="Your resonance"
            />
            <HealMonitor compact />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 items-start">
          {/* Form */}
          <CalmSection className="space-y-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-xs text-soft-foreground">
                Drafts are saved locally in your browser.
              </p>
              <p
                className={cn(
                  'text-xs',
                  saveStatus === 'saving'
                    ? 'text-soft-foreground'
                    : saveStatus === 'saved'
                    ? 'text-emerald-600'
                    : 'text-soft-foreground'
                )}
              >
                {saveStatus === 'saving'
                  ? 'Saving draft...'
                  : saveStatus === 'saved'
                  ? 'Draft saved'
                  : 'Draft idle'}
              </p>
            </div>

            <div className="space-y-3">
              <Input
                placeholder="Give your topic a title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-invalid={hasErrors && !title.trim()}
              />
              <div className="flex flex-col sm:flex-row gap-3">
                <Select
                  value={category}
                  onValueChange={(val) =>
                    setCategory(val as TopicCategory | '')
                  }
                  aria-label="Choose a category"
                >
                  <option value="">Select a category</option>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
                <Select
                  value={emotionalTone}
                  onValueChange={(val) =>
                    setEmotionalTone(val as DraftData['emotionalTone'])
                  }
                  aria-label="Emotional tone"
                >
                  <option value="">Tone of this topic (optional)</option>
                  {EMOTIONAL_TONES.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone.charAt(0).toUpperCase() + tone.slice(1)}
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                ref={contentRef}
                rows={8}
                placeholder="Write as if you are talking to someone kind who genuinely wants to understand your travel reality..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                aria-invalid={hasErrors && !content.trim()}
              />
              <Input
                placeholder="Tags, separated by commas (e.g. airports, sensory, group trips)"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>

            {hasErrors && (
              <p className="text-xs text-red-500">
                Please fill in a title, category, and content before posting.
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-2">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                variant="gentle"
              >
                {isSubmitting ? 'Posting gently...' : 'Post topic'}
              </Button>
              <div className="text-xs text-soft-foreground">
                By posting, you agree to keep things kind, practical, and
                grounded in lived experience.
              </div>
            </div>
          </CalmSection>

          {/* Preview & guidance */}
          <div className="space-y-4">
            <EmotionalCard tone="supportive" className="p-4">
              <h2 className="text-sm font-gentle mb-2">Live preview</h2>
              <p className="text-xs text-soft-foreground mb-2">
                This is roughly how your topic will feel in the forum.
              </p>
              <div className="border border-soft-divider rounded-lg p-3 text-sm bg-soft-background">
                <h3 className="font-medium mb-1">
                  {title || 'Your title will appear here'}
                </h3>
                <p className="text-xs text-soft-foreground mb-1">
                  {category || 'Category not selected yet'}{' '}
                  {emotionalTone ? `• Tone: ${emotionalTone}` : null}
                </p>
                <p className="text-xs text-soft-foreground mb-2">
                  {truncatedPreview || 'Start writing to see a preview...'}
                </p>
                {tagList.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {tagList.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-soft-page text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </EmotionalCard>

            <EmotionalCard tone="informative" className="p-4">
              <h2 className="text-sm font-gentle mb-2">Gentle posting tips</h2>
              <ul className="text-xs text-soft-foreground space-y-1.5">
                <li>
                  You can talk about difficult things without sharing graphic
                  details—protect your nervous system and others&apos;.
                </li>
                <li>
                  You&apos;re allowed to say &quot;I don&apos;t know
                  yet&quot;. Questions are as welcome as answers.
                </li>
                <li>
                  Voice notes or voice-first drafts are valid. You can always
                  come back later to refine.
                </li>
              </ul>
            </EmotionalCard>

            <DogsBodLoader />
          </div>
        </div>
      </div>

      <VoiceStatus />
    </div>
  );
};

export default ForumNewPostPage;
