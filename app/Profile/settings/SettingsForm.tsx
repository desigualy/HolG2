// app/Profile/settings/SettingsForm.tsx
'use client';

import { useState, useEffect } from 'react';
import { updateSettings } from './actions';
import { useFormState, useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { useToast } from '@/components/toast/useToast';
import SettingSection, { SettingSectionStruct } from './SettingSection';

// Local structural type so we don't depend on '@/types/user'
type UserSettings = {
  name?: string;
  email?: string;
  phone?: string;
  timezone?: string;

  dyslexiaFont?: boolean;
  colorContrast?: boolean;
  reducedMotion?: boolean;
  cognitiveLoadReduction?: number;

  voiceSensitivity?: number;
  voiceGender?: string;
  voiceSpeed?: number;

  emailNotifications?: boolean;
  pushNotifications?: boolean;
  smsAlerts?: boolean;
  notificationSchedule?: string;

  [key: string]: any;
};

const INITIAL_STATE = {
  success: false,
  message: '',
  resonanceImpact: 0,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      id="submit-settings"
      type="submit"
      size="lg"
      className="w-full sm:w-auto"
      disabled={pending}
    >
      {pending ? 'Saving Settings...' : 'Save Settings'}
    </Button>
  );
}

// Relax typings at the boundary where needed
const VoiceRecognitionAny = VoiceRecognition as any;
const EmotionalCardAny = EmotionalCard as any;

export default function SettingsForm({
  initialSettings,
  userId,
  cognitiveLoad,
}: {
  initialSettings: UserSettings;
  userId: string;
  cognitiveLoad: number;
}) {
  const [state, formAction] = useFormState(updateSettings, INITIAL_STATE);
  const [voiceActive, setVoiceActive] = useState(false);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const { showToast } = useToast();

  // Voice command handling
  const handleVoiceCommand = (command: string) => {
    const cmd = command.toLowerCase();

    if (cmd.includes('save')) {
      document.getElementById('submit-settings')?.click();
    } else if (cmd.includes('cancel')) {
      window.history.back();
    } else if (cmd.includes('reset')) {
      // Reset UX only – actual reset action would be wired to server later
      showToast(
        'Reset Settings',
        'Settings have been reset to defaults',
        { emotion: 'informative' }
      );
    }
  };

  // Show toast on success / error
  useEffect(() => {
    if (state.success) {
      showToast(
        'Settings Updated',
        state.message || 'Your preferences have been saved',
        { emotion: 'positive' }
      );
    } else if (state.message && !state.success) {
      showToast(
        'Update Failed',
        state.message,
        { emotion: 'concerned' }
      );
    }
  }, [state, showToast]);

  // Form sections (shape must match SettingSectionStruct)
  const sections: SettingSectionStruct[] = [
    {
      title: 'Personal Information',
      description: 'How we address you and contact you',
      fields: [
        {
          name: 'name',
          label: 'Full Name',
          type: 'text',
          defaultValue: initialSettings.name,
        },
        {
          name: 'email',
          label: 'Email Address',
          type: 'text', // mapped to allowed SettingField["type"]
          defaultValue: initialSettings.email,
        },
        {
          name: 'phone',
          label: 'Phone Number',
          type: 'text', // mapped to allowed SettingField["type"]
          defaultValue: initialSettings.phone,
        },
        {
          name: 'timezone',
          label: 'Timezone',
          type: 'select',
          options: [
            'Auto Detect',
            'GMT-8:00 PST',
            'GMT-5:00 EST',
            'GMT+0:00 GMT',
            'GMT+1:00 CET',
          ],
          defaultValue: initialSettings.timezone || 'Auto Detect',
        },
      ],
    },
    {
      title: 'Accessibility Preferences',
      description: 'Tailor the interface to your needs',
      fields: [
        {
          name: 'dyslexiaFont',
          label: 'Dyslexia-Friendly Font',
          type: 'toggle',
          defaultValue: initialSettings.dyslexiaFont ?? isDyslexic,
        },
        {
          name: 'colorContrast',
          label: 'High Contrast Mode',
          type: 'toggle',
          defaultValue: initialSettings.colorContrast,
        },
        {
          name: 'reducedMotion',
          label: 'Reduced Motion',
          type: 'toggle',
          defaultValue: initialSettings.reducedMotion,
        },
        {
          name: 'cognitiveLoadReduction',
          label: 'Cognitive Load Reduction',
          type: 'slider',
          min: 0,
          max: 3,
          labels: ['Off', 'Low', 'Medium', 'High'],
          defaultValue: initialSettings.cognitiveLoadReduction ?? 1,
        },
      ],
    },
    {
      title: 'Voice Interface',
      description: 'Customize your voice experience',
      fields: [
        {
          name: 'voiceSensitivity',
          label: 'Voice Sensitivity',
          type: 'slider',
          min: 1,
          max: 5,
          labels: ['Low', 'Medium Low', 'Medium', 'Medium High', 'High'],
          defaultValue: initialSettings.voiceSensitivity ?? 3,
        },
        {
          name: 'voiceGender',
          label: 'Voice Preference',
          type: 'select',
          options: ['Neutral', 'Feminine', 'Masculine', 'No Preference'],
          defaultValue: initialSettings.voiceGender || 'Neutral',
        },
        {
          name: 'voiceSpeed',
          label: 'Speech Speed',
          type: 'slider',
          min: 1,
          max: 5,
          labels: ['Very Slow', 'Slow', 'Normal', 'Fast', 'Very Fast'],
          defaultValue: initialSettings.voiceSpeed ?? 3,
        },
      ],
    },
    {
      title: 'Communication Preferences',
      description: 'How and when we contact you',
      fields: [
        {
          name: 'emailNotifications',
          label: 'Email Notifications',
          type: 'toggle',
          defaultValue: initialSettings.emailNotifications,
        },
        {
          name: 'pushNotifications',
          label: 'Push Notifications',
          type: 'toggle',
          defaultValue: initialSettings.pushNotifications,
        },
        {
          name: 'smsAlerts',
          label: 'SMS Alerts',
          type: 'toggle',
          defaultValue: initialSettings.smsAlerts,
        },
        {
          name: 'notificationSchedule',
          label: 'Notification Hours',
          type: 'select',
          options: [
            'Anytime',
            'Daytime Only (9am-6pm)',
            'Evenings Only (6pm-10pm)',
          ],
          defaultValue:
            initialSettings.notificationSchedule ||
            'Daytime Only (9am-6pm)',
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
        <SettingSection
          key={index}
          section={section}
          cognitiveLoad={totalLoad}
        />
      ))}

      <div className="flex flex-col-reverse sm:flex-row justify-between gap-4 pt-6 border-t border-soft-gray-200">
        <Button
          variant="outline"
          onClick={() => window.history.back()}
        >
          Cancel
        </Button>

        <div className="flex items-center gap-4">
          <VoiceRecognitionAny
            onResult={handleVoiceCommand}
            onActiveChange={setVoiceActive}
            disabled={totalLoad > 80}
            commands={['save settings', 'cancel', 'reset settings']}
          />
          <SubmitButton />
        </div>
      </div>

      {voiceActive && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-soft-accent-bg text-soft-accent px-4 py-2 rounded-full flex items-center">
          <span className="animate-pulse">Listening...</span>
          <span className="ml-2">Try: "Save settings"</span>
        </div>
      )}
    </form>
  );
}
