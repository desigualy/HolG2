'use client';

import { useState, useEffect } from 'react';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { fetchUserSettingsPreview } from '@/services/userService';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useToast } from '@/components/toast/useToast';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

// Local structural UserSettings type (to avoid '@/types/user' issues)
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

interface SettingsPreviewProps {
  userId: string;
  cognitiveLoad: number;
}

// Relax EmotionalCard typing at the boundary
const EmotionalCardAny = EmotionalCard as any;

// Fallback icon component
const Icon = ({ name, size = 20 }: { name: string; size?: number }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        opacity: 0.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.8,
      }}
    >
      {name[0].toUpperCase()}
    </div>
  );
};

export default function SettingsPreview({
  userId,
  cognitiveLoad,
}: SettingsPreviewProps) {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const { isDyslexic } = useDyslexiaFont();
  const { showToast } = useToast();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const data = await fetchUserSettingsPreview(userId);
        setSettings(data);
      } catch (error) {
        showToast('Unable to load settings', 'Your preview may be limited', {
          emotion: 'concerned',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();

    // Listen for settings updates
    const handleSettingsUpdate = () => fetchSettings();
    window.addEventListener('settingsUpdated', handleSettingsUpdate);
    return () =>
      window.removeEventListener('settingsUpdated', handleSettingsUpdate);
  }, [userId, showToast]);

  // Loading skeleton
  if (loading || !settings) {
    return (
      <EmotionalCardAny>
        <div className="p-6 space-y-4">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-32 w-full rounded-lg mt-4" />
        </div>
      </EmotionalCardAny>
    );
  }

  return (
    <EmotionalCardAny>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <h3 className={`font-gentle ${isDyslexic ? 'font-dyslexia' : ''}`}>
            Settings Preview
          </h3>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Refresh preview"
            onClick={() => window.dispatchEvent(new Event('settingsUpdated'))}
          >
            <RefreshCw size={18} />
          </Button>
        </div>

        {/* Accessibility */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="bg-soft-gray-100 p-2 rounded-lg">
              <Icon name="accessibility" />
            </div>
            <div>
              <p className="text-soft-gray text-sm">Accessibility</p>
              <p className={isDyslexic ? 'font-dyslexia' : ''}>
                {settings.dyslexiaFont ? 'Dyslexia Font On' : 'Standard Font'} •
                {settings.colorContrast ? ' High Contrast' : ' Normal Contrast'} •
                {settings.reducedMotion ? ' Reduced Motion' : ' Full Motion'}
              </p>
            </div>
          </div>

          {/* Voice Interface */}
          <div className="flex items-center gap-3">
            <div className="bg-soft-gray-100 p-2 rounded-lg">
              <Icon name="voice" />
            </div>
            <div>
              <p className="text-soft-gray text-sm">Voice Interface</p>
              <p className={isDyslexic ? 'font-dyslexia' : ''}>
                {settings.voiceGender} Voice • Level {settings.voiceSensitivity} Sensitivity •
                Speed {settings.voiceSpeed}
              </p>
            </div>
          </div>

          {/* Notifications */}
          <div className="flex items-center gap-3">
            <div className="bg-soft-gray-100 p-2 rounded-lg">
              <Icon name="notifications" />
            </div>
            <div>
              <p className="text-soft-gray text-sm">Notifications</p>
              <p className={isDyslexic ? 'font-dyslexia' : ''}>
                {settings.emailNotifications ? 'Email ' : ''}
                {settings.pushNotifications ? 'Push ' : ''}
                {settings.smsAlerts ? 'SMS ' : ''}
                {!settings.emailNotifications &&
                !settings.pushNotifications &&
                !settings.smsAlerts
                  ? 'None'
                  : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Cognitive Load */}
        <div className="pt-4 border-t border-soft-gray-200">
          <h4 className="font-medium mb-3">
            {applyToneSofteners('Cognitive Load Reduction', totalLoad)}
          </h4>

          <div className="w-full bg-soft-gray-200 rounded-full h-2.5">
            <div
              className="bg-soft-accent h-2.5 rounded-full"
              style={{
                width: `${(settings.cognitiveLoadReduction ?? 0) * 33}%`,
              }}
            />
          </div>

          <div className="flex justify-between text-sm text-soft-gray mt-1">
            <span>Off</span>
            <span>High</span>
          </div>
        </div>

        {/* Learn More Button */}
        <Button variant="outline" className="w-full">
          <a href="/accessibility" target="_blank">
            Learn About Accessibility Options
          </a>
        </Button>
      </div>
    </EmotionalCardAny>
  );
}
