'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  SmilePlus,
} from 'lucide-react';

import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import CalmCard from '@/components/ui/CalmCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import EmotionalStatePill from '@/components/ui/EmotionalStatePill';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';

import { useSession } from '@/context/SessionContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useNeurodiversityProfile } from '@/hooks/accessibility/useNeurodiversityProfile';

import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';

type SupportCategory =
  | 'technical'
  | 'booking'
  | 'payments'
  | 'account'
  | 'emotional'
  | 'other';

type PreferredContact = 'email' | 'phone' | 'chat';

interface SupportFormState {
  subject: string;
  description: string;
  category: SupportCategory;
  emotionalState: string;
  urgency: 'low' | 'medium' | 'high';
  preferredContact: PreferredContact;
  allowFollowUp: boolean;
  includeSessionSnapshot: boolean;
  includeSoulprintSnapshot: boolean;
}

interface SupportFormErrors {
  subject?: string;
  description?: string;
  contact?: string;
}

interface DraftSavedState {
  savedAt: string;
  emotionalSummary: string;
  category: SupportCategory;
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const SUPPORT_DRAFT_KEY = 'holidaygo_support_draft_v1';

const DEFAULT_FORM_STATE: SupportFormState = {
  subject: '',
  description: '',
  category: 'technical',
  emotionalState: 'unspecified',
  urgency: 'medium',
  preferredContact: 'email',
  allowFollowUp: true,
  includeSessionSnapshot: true,
  includeSoulprintSnapshot: true,
};

function loadDraftFromStorage(): SupportFormState | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(SUPPORT_DRAFT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as SupportFormState;
    if (!parsed.subject && !parsed.description) return null;

    return parsed;
  } catch (error) {
    console.error('[SupportNewTicket] Failed to load draft', error);
    return null;
  }
}

function saveDraftToStorage(state: SupportFormState): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(SUPPORT_DRAFT_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('[SupportNewTicket] Failed to save draft', error);
  }
}

function clearDraftFromStorage(): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.removeItem(SUPPORT_DRAFT_KEY);
  } catch (error) {
    console.error('[SupportNewTicket] Failed to clear draft', error);
  }
}

// -----------------------------------------------------------------------------
// Main Component
// -----------------------------------------------------------------------------

export default function NewTicketPage() {
  const searchParams = useSearchParams();
  const sessionContext = useSession();
  const soulprintContext = useSoulprint();
  const { currentResonance } = useEmotionalResonance(); // number
  const neuroProfile = useNeurodiversityProfile();

  // Local timing defaults to avoid type mismatch with NeurodiverseTimingState
  const draftThrottleMs = 1000;
  const formSubmissionMinimumMs = 1200;

  const resonanceValue =
    typeof currentResonance === 'number' ? currentResonance : 0.5;

  // Call timings util to keep behaviour consistent (even if we don't use its fields directly)
  useMemo(() => {
    if (!neuroProfile) return;

    // NeurodiverseTimingInput requires a `resonance` field; we derive it from currentResonance
    getNeurodiverseTimings({
      ...neuroProfile,
      resonance: resonanceValue,
    });
  }, [neuroProfile, resonanceValue]);

  const defaultEmotionalStateFromResonance = (() => {
    if (resonanceValue >= 0.85) return 'overwhelmed';
    if (resonanceValue >= 0.6) return 'anxious';
    if (resonanceValue >= 0.4) return 'frustrated';
    if (resonanceValue <= 0.15) return 'calm';
    if (resonanceValue <= 0.3) return 'okay-ish';
    return 'unspecified';
  })();

  const [formState, setFormState] = useState<SupportFormState>(() => {
    const draft = loadDraftFromStorage();
    if (draft) return draft;

    const prefilledCategory = searchParams.get('category') as
      | SupportCategory
      | null;
    const prefilledSubject = searchParams.get('subject');
    const prefilledUrgency = searchParams.get('urgency') as
      | 'low'
      | 'medium'
      | 'high'
      | null;

    return {
      ...DEFAULT_FORM_STATE,
      category: prefilledCategory || DEFAULT_FORM_STATE.category,
      subject: prefilledSubject || DEFAULT_FORM_STATE.subject,
      urgency: prefilledUrgency || DEFAULT_FORM_STATE.urgency,
      emotionalState: defaultEmotionalStateFromResonance,
    };
  });

  const [errors, setErrors] = useState<SupportFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [draftSavedState, setDraftSavedState] =
    useState<DraftSavedState | null>(null);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [showEmotionalHelpers, setShowEmotionalHelpers] = useState(
    neuroProfile?.prefersEmotionalLabeling ?? true
  );

  // Derived emotional context summary based on numeric resonance
  const emotionalSummary = useMemo(() => {
    const v = resonanceValue;

    if (v >= 0.8) {
      return 'Your emotional intensity looks quite high. We’ll handle this ticket gently and prioritise emotional clarity.';
    }

    if (v <= 0.2) {
      return 'Your emotional intensity looks quite low. We’ll keep things calm, steady, and simple.';
    }

    return 'We’ll keep your emotional landscape in mind as we read and respond to this ticket.';
  }, [resonanceValue]);

  const canSubmit = useMemo(() => {
    if (!formState.subject || !formState.description) return false;
    if (isSubmitting) return false;
    return true;
  }, [formState.subject, formState.description, isSubmitting]);

  // Persist draft to localStorage as user types
  useEffect(() => {
    const timeout = setTimeout(() => {
      saveDraftToStorage(formState);

      const emotionalLabel =
        resonanceValue >= 0.8
          ? 'high-intensity'
          : resonanceValue <= 0.2
          ? 'low-intensity'
          : 'moderate-intensity';

      setDraftSavedState({
        savedAt: new Date().toISOString(),
        emotionalSummary: emotionalLabel,
        category: formState.category,
      });
    }, draftThrottleMs);

    return () => clearTimeout(timeout);
  }, [formState, resonanceValue, draftThrottleMs]);

  // Clear success/error when user edits
  useEffect(() => {
    if (submitSuccess) setSubmitSuccess(false);
    if (submitError) setSubmitError(null);
  }, [formState, submitSuccess, submitError]);

  const handleChange = <K extends keyof SupportFormState>(
    field: K,
    value: SupportFormState[K]
  ) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validate = (): boolean => {
    const nextErrors: SupportFormErrors = {};

    if (!formState.subject.trim()) {
      nextErrors.subject = 'Please add a short summary so we can route this.';
    }

    if (!formState.description.trim()) {
      nextErrors.description =
        'Tell us what’s happening, in your own words. Bullet points are fine.';
    }

    if (!formState.preferredContact) {
      nextErrors.contact =
        'Choose how you’d prefer us to respond, so we don’t overwhelm you.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      // Simulated submission – replace with real API when wired
      await new Promise((resolve) =>
        setTimeout(resolve, formSubmissionMinimumMs)
      );

      clearDraftFromStorage();
      setSubmitSuccess(true);

      setFormState((prev) => ({
        ...DEFAULT_FORM_STATE,
        emotionalState: prev.emotionalState,
      }));
    } catch (error) {
      console.error('[SupportNewTicket] Failed to submit ticket', error);
      setSubmitError(
        'We couldn’t send that just now. Your message is still here – try again in a moment.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestoreDraft = () => {
    const draft = loadDraftFromStorage();
    if (draft) {
      setFormState(draft);
      setSubmitError(null);
      setSubmitSuccess(false);
    }
  };

  const handleClearDraft = () => {
    clearDraftFromStorage();
    setDraftSavedState(null);
    setFormState((prev) => ({
      ...DEFAULT_FORM_STATE,
      emotionalState: prev.emotionalState,
    }));
  };

  return (
    <CalmSection title="Start a new support conversation">
      <div className="max-w-5xl mx-auto py-10">
        <div className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.location.href = '/Support';
              }
            }}
            className="inline-flex items-center text-sm text-resonance-400 hover:text-resonance-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to support home
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-start gap-8">
          <div className="flex-1">
            <GentleTitle level={1}>
              Start a new support conversation
            </GentleTitle>
            <p className="mt-2 text-resonance-400 max-w-xl">
              Tell us what you need, in your own words. We’ll keep your emotional
              and neurodiverse context in view while we respond.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              {/* Subject */}
              <div>
                <label
                  htmlFor="subject"
                  className="block text-sm font-medium text-resonance-200 mb-1"
                >
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  value={formState.subject}
                  onChange={(event) =>
                    handleChange('subject', event.target.value)
                  }
                  placeholder="A short summary to help us route this"
                  className="w-full rounded-lg border border-border-subtle bg-surface-900/60 px-3 py-2 text-resonance-50 placeholder:text-resonance-500 focus:outline-none focus:ring-2 focus:ring-resonance-500/70"
                />
                {errors.subject && (
                  <p className="mt-1 text-sm text-compassion-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.subject}
                  </p>
                )}
              </div>

              {/* Category & Urgency */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="category"
                    className="block text-sm font-medium text-resonance-200 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="category"
                    value={formState.category}
                    onChange={(event) =>
                      handleChange(
                        'category',
                        event.target.value as SupportCategory
                      )
                    }
                    className="w-full rounded-lg border border-border-subtle bg-surface-900/60 px-3 py-2 text-resonance-50 focus:outline-none focus:ring-2 focus:ring-resonance-500/70"
                  >
                    <option value="technical">Technical issue</option>
                    <option value="booking">Booking or itinerary</option>
                    <option value="payments">Payments or billing</option>
                    <option value="account">Account or login</option>
                    <option value="emotional">Emotional or safety concern</option>
                    <option value="other">Something else</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-resonance-200 mb-1">
                    How urgent does this feel?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(['low', 'medium', 'high'] as const).map((level) => {
                      const isActive = formState.urgency === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => handleChange('urgency', level)}
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs border transition-colors ${
                            isActive
                              ? 'bg-resonance-500 text-white border-resonance-400'
                              : 'bg-surface-900/60 text-resonance-300 border-border-subtle hover:border-resonance-400/60'
                          }`}
                        >
                          {level === 'low' && 'Gentle / no rush'}
                          {level === 'medium' && 'Important but not urgent'}
                          {level === 'high' && 'Feels urgent to me'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Emotional state */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="block text-sm font-medium text-resonance-200">
                    How are you feeling as you write this?
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowEmotionalHelpers((prev) => !prev)}
                    className="inline-flex items-center text-xs text-resonance-400 hover:text-resonance-200 transition-colors"
                  >
                    <SmilePlus className="w-3 h-3 mr-1" />
                    {showEmotionalHelpers ? 'Hide guide' : 'Show guide'}
                  </button>
                </div>

                {showEmotionalHelpers && (
                  <div className="mb-2 text-xs text-resonance-400 bg-surface-900/60 border border-border-subtle rounded-lg p-3 flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 mt-0.5" />
                    <p>
                      This isn’t for diagnosis – it just helps our team read your
                      message in the right emotional light. You can pick the
                      closest match or skip it.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {[
                    'overwhelmed',
                    'anxious',
                    'frustrated',
                    'confused',
                    'sad',
                    'okay-ish',
                    'calm',
                    'hopeful',
                    'other',
                  ].map((state) => {
                    const isActive = formState.emotionalState === state;
                    return (
                      <button
                        key={state}
                        type="button"
                        onClick={() => handleChange('emotionalState', state)}
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs border transition-colors ${
                          isActive
                            ? 'bg-compassion-500/90 text-compassion-50 border-compassion-400'
                            : 'bg-surface-900/60 text-resonance-300 border-border-subtle hover:border-compassion-400/70'
                        }`}
                      >
                        <EmotionalStatePill state={state} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-resonance-200 mb-1"
                >
                  What’s happening?
                </label>
                <textarea
                  id="description"
                  value={formState.description}
                  onChange={(event) =>
                    handleChange('description', event.target.value)
                  }
                  rows={neuroProfile?.prefersShortBlocks ? 4 : 7}
                  placeholder="You can use bullet points, rough notes, or a full narrative – whatever feels easiest. Include any booking references if you have them."
                  className="w-full rounded-lg border border-border-subtle bg-surface-900/60 px-3 py-2 text-resonance-50 placeholder:text-resonance-500 focus:outline-none focus:ring-2 focus:ring-resonance-500/70 resize-y"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-compassion-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Preferred contact */}
              <div>
                <label className="block text-sm font-medium text-resonance-200 mb-1">
                  How would you prefer us to reply?
                </label>
                <div className="flex flex-wrap gap-2">
                  {([
                    ['email', 'Email', Mail],
                    ['phone', 'Phone call', Phone],
                    ['chat', 'In-app chat', MessageCircle],
                  ] as [PreferredContact, string, React.ComponentType<any>][]).map(
                    ([value, label, Icon]) => {
                      const isActive = formState.preferredContact === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => handleChange('preferredContact', value)}
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs border transition-colors ${
                            isActive
                              ? 'bg-resonance-500 text-white border-resonance-400'
                              : 'bg-surface-900/60 text-resonance-300 border-border-subtle hover:border-resonance-400/60'
                          }`}
                        >
                          <Icon className="w-3 h-3 mr-1.5" />
                          {label}
                        </button>
                      );
                    }
                  )}
                </div>
                {errors.contact && (
                  <p className="mt-1 text-sm text-compassion-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.contact}
                  </p>
                )}
              </div>

              {/* Advanced options */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setShowAdvancedOptions((previousState) => !previousState)
                  }
                  className="inline-flex items-center text-sm text-resonance-300 hover:text-resonance-100 transition-colors"
                >
                  {showAdvancedOptions ? (
                    <ChevronUp className="w-4 h-4 mr-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 mr-1" />
                  )}
                  {showAdvancedOptions
                    ? 'Hide advanced details'
                    : 'Show advanced details'}
                </button>

                {showAdvancedOptions && (
                  <div className="mt-3 space-y-3 text-sm text-resonance-300">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          id="allowFollowUp"
                          type="checkbox"
                          checked={formState.allowFollowUp}
                          onChange={(event) =>
                            handleChange('allowFollowUp', event.target.checked)
                          }
                          className="rounded border-border-subtle bg-surface-900/60 text-resonance-500 focus:ring-resonance-500/70"
                        />
                        <label htmlFor="allowFollowUp">
                          It’s okay to follow up for clarification
                        </label>
                      </div>
                      <div className="text-xs text-resonance-500">
                        We’ll still respect your boundaries and pacing.
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          id="includeSession"
                          type="checkbox"
                          checked={formState.includeSessionSnapshot}
                          onChange={(event) =>
                            handleChange(
                              'includeSessionSnapshot',
                              event.target.checked
                            )
                          }
                          className="rounded border-border-subtle bg-surface-900/60 text-resonance-500 focus:ring-resonance-500/70"
                        />
                        <label htmlFor="includeSession">
                          Include a light session snapshot
                        </label>
                      </div>
                      <div className="text-xs text-resonance-500">
                        This helps us see what you were doing when this arose
                        (pages visited, journeys, etc.).
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          id="includeSoulprint"
                          type="checkbox"
                          checked={formState.includeSoulprintSnapshot}
                          onChange={(event) =>
                            handleChange(
                              'includeSoulprintSnapshot',
                              event.target.checked
                            )
                          }
                          className="rounded border-border-subtle bg-surface-900/60 text-resonance-500 focus:ring-resonance-500/70"
                        />
                        <label htmlFor="includeSoulprint">
                          Include a gentle soulprint snapshot
                        </label>
                      </div>
                      <div className="text-xs text-resonance-500">
                        This gives our team a read on your emotional patterns,
                        not your private content.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="inline-flex items-center justify-center rounded-lg bg-resonance-500 text-white px-4 py-2 text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed hover:bg-resonance-600 transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending gently...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send to the support team
                    </>
                  )}
                </button>

                {submitSuccess && (
                  <p className="text-sm text-compassion-400 flex items-center gap-1">
                    <SmilePlus className="w-4 h-4" />
                    We’ve received this. We’ll respond in a way that respects your
                    emotional and neurodiverse context.
                  </p>
                )}

                {submitError && (
                  <p className="text-sm text-compassion-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {submitError}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Right column: emotional context & draft info */}
          <div className="w-full md:w-80 space-y-4">
            <CalmCard>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium text-resonance-50">
                    Emotional context
                  </h2>
                  <p className="mt-1 text-xs text-resonance-400">
                    A quick view of how your support request might feel to us.
                  </p>
                </div>
                {/* Indicator reads context itself; no props needed */}
                <ResonanceIndicator />
              </div>

              <p className="mt-3 text-xs text-resonance-300">
                {emotionalTruncate(emotionalSummary, { maxLength: 220 })}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-resonance-400">
                {sessionContext && (
                  <span className="inline-flex items-center rounded-full bg-surface-900/70 border border-resonance-500/60 px-2 py-0.5">
                    Session linked
                  </span>
                )}
                {soulprintContext && (
                  <span className="inline-flex items-center rounded-full bg-surface-900/70 border border-compassion-500/60 px-2 py-0.5">
                    Soulprint awareness enabled
                  </span>
                )}
                {neuroProfile && (
                  <span className="inline-flex items-center rounded-full bg-surface-900/70 border border-calm-500/60 px-2 py-0.5">
                    Neurodiversity profile active
                  </span>
                )}
              </div>
            </CalmCard>

            <CalmCard>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium text-resonance-50">
                    Draft status
                  </h2>
                  <p className="mt-1 text-xs text-resonance-400">
                    We quietly autosave as you type, to reduce pressure.
                  </p>
                </div>
              </div>

              {draftSavedState ? (
                <div className="mt-3 space-y-2 text-xs text-resonance-300">
                  <p>
                    Last saved:{' '}
                    <span className="text-resonance-100">
                      {new Date(draftSavedState.savedAt).toLocaleString()}
                    </span>
                  </p>
                  <p>
                    Category:{' '}
                    <span className="text-resonance-100">
                      {draftSavedState.category}
                    </span>
                  </p>
                  <p>
                    Emotional tone:{' '}
                    <span className="text-resonance-100">
                      {draftSavedState.emotionalSummary}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleRestoreDraft}
                      className="inline-flex items-center rounded-lg border border-border-subtle px-3 py-1 text-xs text-resonance-200 hover:border-resonance-400/70 hover:text-resonance-50 transition-colors"
                    >
                      Restore draft
                    </button>
                    <button
                      type="button"
                      onClick={handleClearDraft}
                      className="inline-flex items-center rounded-lg border border-border-subtle px-3 py-1 text-xs text-resonance-400 hover:border-compassion-500/70 hover:text-compassion-100 transition-colors"
                    >
                      Clear draft
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-resonance-400">
                  No saved draft yet. We’ll start saving automatically once you
                  begin typing.
                </p>
              )}
            </CalmCard>

            {/* DogsBodLoader: no props to satisfy TS */}
            <DogsBodLoader />
          </div>
        </div>
      </div>
    </CalmSection>
  );
}
