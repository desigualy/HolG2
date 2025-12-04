// app/Profile/preferences/PreferenceForm.tsx
'use client';

import { useState, useEffect } from 'react';

import { updatePreferences } from './actions';
import { useFormState, useFormStatus } from 'react-dom';

import { Button } from '@/components/ui/button';
import EmotionalCard from '@/components/ui/EmotionalCard';
import PreferenceSection from './PreferenceSection';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

import VoiceRecognition from '@/components/voice/VoiceRecognition';

import { useRouter } from 'next/navigation';
import { useToast } from '@/components/toast/useToast';

// Local type definitions to avoid missing ./types exports
export interface PreferenceFieldStruct {
  name: string;
  label: string;
  type: 'select' | 'tags' | 'slider' | 'text';
  defaultValue?: string | number | string[];
  options?: string[];
  min?: number;
  max?: number;
  labels?: string[];
}

export interface PreferenceSectionStruct {
  title: string;
  description: string;
  fields: PreferenceFieldStruct[];
}

const EmotionalCardAny = EmotionalCard as any;
const VoiceRecognitionAny = VoiceRecognition as any;

type UserPreferencesStruct = { [key: string]: any };

const INITIAL_STATE = {
  success: false,
  message: '',
  resonanceImpact: 0,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      id="submit-preferences"
      size="lg"
      className="w-full sm:w-auto"
      disabled={pending}
    >
      {pending ? 'Saving Preferences...' : 'Save Preferences'}
    </Button>
  );
}

export default function PreferenceForm({
  initialPreferences,
  userId,
  cognitiveLoad,
}: {
  initialPreferences: UserPreferencesStruct;
  userId: string;
  cognitiveLoad: number;
}) {
  const [state, formAction] = useFormState(updatePreferences, INITIAL_STATE);
  const [voiceActive, setVoiceActive] = useState(false);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const router = useRouter();
  const { showSuccess, showError } = useToast();

  const handleVoiceCommand = (cmd: string) => {
    const command = cmd.toLowerCase();
    if (command.includes('save')) {
      document.getElementById('submit-preferences')?.click();
    } else if (command.includes('cancel')) {
      router.push('/Profile');
    }
  };

  useEffect(() => {
    if (state.success) {
      showSuccess(
        'Preferences Updated',
        state.message || 'Your settings have been saved'
      );

      setTimeout(() => {
        const event = new Event('resonanceUpdate');
        window.dispatchEvent(event);
      }, 500);
    } else if (state.message && !state.success) {
      showError('Update Failed', state.message);
    }
  }, [state, showSuccess, showError]);

  const sections: PreferenceSectionStruct[] = [
    {
      title: 'Travel Style',
      description: 'How you like to experience destinations',
      fields: [
        {
          name: 'pace',
          label: 'Travel Pace',
          type: 'select',
          options: ['Relaxed', 'Balanced', 'Active', 'Intensive'],
          defaultValue: initialPreferences.pace,
        },
        {
          name: 'interests',
          label: 'Primary Interests',
          type: 'tags',
          options: [
            'Nature',
            'History',
            'Food',
            'Art',
            'Adventure',
            'Relaxation',
            'Culture',
            'Shopping',
          ],
          defaultValue: initialPreferences.interests,
        },
        {
          name: 'groupSizePreference',
          label: 'Group Size',
          type: 'select',
          options: ['Solo', 'Small (2-4)', 'Medium (5-8)', 'Large (9+)'],
          defaultValue: initialPreferences.groupSizePreference || 'Small (2-4)',
        },
      ],
    },

    {
      title: 'Comfort & Accessibility',
      description: 'Your physical and sensory needs',
      fields: [
        {
          name: 'sensoryPreferences',
          label: 'Sensory Preferences',
          type: 'tags',
          options: [
            'Low noise',
            'Soft lighting',
            'Uncrowded',
            'Calm colors',
            'Tactile elements',
            'Scent-free',
          ],
          defaultValue: initialPreferences.sensoryPreferences,
        },
        {
          name: 'accessibilityRequirements',
          label: 'Accessibility Needs',
          type: 'tags',
          options: [
            'Wheelchair access',
            'Step-free paths',
            'Quiet rooms',
            'Sensory breaks',
            'Visual aids',
            'Assistance available',
          ],
          defaultValue: initialPreferences.accessibilityRequirements,
        },
        {
          name: 'comfortLevel',
          label: 'Comfort Level',
          type: 'select',
          options: ['Basic', 'Comfortable', 'Enhanced Comfort', 'Luxury'],
          defaultValue: initialPreferences.comfortLevel,
        },
      ],
    },

    {
      title: 'Interaction Preferences',
      description: 'How you prefer to engage with your surroundings',
      fields: [
        {
          name: 'socialInteraction',
          label: 'Social Interaction',
          type: 'select',
          options: ['Minimal', 'Moderate', 'High', 'Varies'],
          defaultValue: initialPreferences.socialInteraction ?? 'Moderate',
        },
        {
          name: 'learningStyle',
          label: 'Learning Style',
          type: 'select',
          options: ['Visual', 'Auditory', 'Kinesthetic', 'Reading/Writing'],
          defaultValue: initialPreferences.learningStyle ?? 'Visual',
        },
        {
          name: 'stimulationLevel',
          label: 'Preferred Stimulation',
          type: 'slider',
          min: 1,
          max: 5,
          labels: ['Low', 'Medium Low', 'Medium', 'Medium High', 'High'],
          defaultValue: initialPreferences.stimulationLevel ?? 3,
        },
      ],
    },
  ];

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="userId" value={userId} />

      {state.message && !state.success && (
        <EmotionalCardAny className="mb-6">
          <p className="text-soft-error">{state.message}</p>
        </EmotionalCardAny>
      )}

      {sections.map((section, index) => (
        <PreferenceSection
          key={index}
          section={section}
          cognitiveLoad={totalLoad}
        />
      ))}

      <div className="flex flex-col-reverse sm:flex-row justify-between gap-4 pt-6 border-t border-soft-gray-200">
        <Button variant="outline" onClick={() => router.push('/Profile')}>
          Cancel
        </Button>

        <div className="flex items-center gap-4">
          <VoiceRecognitionAny
            onResult={handleVoiceCommand}
            onActiveChange={setVoiceActive}
            disabled={totalLoad > 80}
            commands={['save preferences', 'cancel']}
          />
          <SubmitButton />
        </div>
      </div>

      {voiceActive && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-soft-accent-bg text-soft-accent px-4 py-2 rounded-full flex items-center">
          <span className="animate-pulse">Listening...</span>
          <span className="ml-2">Try: "Save preferences"</span>
        </div>
      )}
    </form>
  );
}
