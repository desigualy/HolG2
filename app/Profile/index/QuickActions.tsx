// app/Profile/index/QuickActions.tsx
'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

// Correct emotional softener
import { applyToneSofteners } from '@/lib/emotional/tone';

// Local fallback icon (no dependency)
function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <span
      className="opacity-80"
      style={{ fontSize: size, lineHeight: 1 }}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

interface QuickActionsProps {
  userId: string;
  cognitiveLoad: number;
}

export default function QuickActions({ cognitiveLoad }: QuickActionsProps) {
  const router = useRouter();
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  const totalLoad = cognitiveLoad + currentLoad;

  const actions = [
    {
      label: 'Update Preferences',
      description: 'Refine your travel style and needs',
      action: () => router.push('/Profile/preferences'),
      emotion: 'adjustment',
      icon: 'settings',
    },
    {
      label: 'Get Support',
      description: 'Contact our care team',
      action: () => router.push('/Support'),
      emotion: 'supportive',
      icon: 'help',
    },
    {
      label: 'Share Feedback',
      description: 'Help us improve your experience',
      action: () => router.push('/Feedback'),
      emotion: 'constructive',
      icon: 'feedback',
    },
    {
      label: 'Download Data',
      description: 'Export your travel history',
      action: () => console.log('Download data'),
      emotion: 'organized',
      icon: 'download',
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className={`font-gentle ${isDyslexic ? 'font-dyslexia' : ''}`}>
        {applyToneSofteners('Quick Actions', totalLoad)}
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <Button
            key={index}
            variant="outline"
            className="h-auto py-3 flex flex-col items-center text-center"
            onClick={action.action}
          >
            <div className="mb-2 bg-soft-gray-100 p-2 rounded-lg">
              <Icon name={action.icon} size={20} />
            </div>

            <span className="font-medium block">
              {applyToneSofteners(action.label, totalLoad)}
            </span>

            <span className="text-xs text-soft-gray mt-1 block">
              {applyToneSofteners(action.description, totalLoad)}
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}
