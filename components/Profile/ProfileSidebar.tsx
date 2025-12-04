// components/Profile/ProfileSidebar.tsx
import React, { useContext, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  SessionContext,
  EmotionalResonanceContext,
  VoiceContext,
  ThemeContext,
} from '@/context';
import { useDyslexiaFont, useVoiceNav } from '@/hooks/accessibility';
import { useCognitiveLoad } from '@/hooks/cognitive';
import HealMonitor from '@/components/He@l';
import { VoiceStatus } from '@/components/voice';
import { applyEmotionalStyling } from '@/lib/emotional';
import { neurodiverseTime } from '@/utils/neurodiverseTime';

// ... the rest of your imports if there are any

// Helper to safely bound percentages
const clampPercentage = (value: number): number => {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
};

const ProfileSidebar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();

  const session = useContext(SessionContext);
  const emotional = useContext(EmotionalResonanceContext);
  const voice = useContext(VoiceContext);
  const theme = useContext(ThemeContext);

  const dyslexiaFont = useDyslexiaFont();
  const { voiceNavEnabled, registerVoiceCommands } = useVoiceNav();
  const cognitiveLoad = useCognitiveLoad();

  const logout = useCallback(() => {
    // ... your existing logout logic
  }, [
    // ... your existing dependencies
  ]);

  useEffect(() => {
    if (!voiceNavEnabled) return;

    const commands: Record<string, () => void> = {};

    // Map navigation items to voice commands
    NAV_ITEMS.forEach((item) => {
      if (!item.disabled) {
        commands[item.voiceCommand] = () => router.push(item.path);
      }
    });

    // Home command
    commands['go home'] = () => router.push('/');

    // Logout
    commands['log out'] = logout;
    commands['logout'] = logout;

    registerVoiceCommands(commands);
  }, [registerVoiceCommands, router, logout, voiceNavEnabled]);

  // Emotional styling
  const emotionalStyles = applyEmotionalStyling({
    emotionalState: emotional?.state ?? 'calm',
    themeMode: theme?.mode ?? 'system',
  });

  const safeCognitiveLoad = clampPercentage(cognitiveLoad ?? 0);
  const neuroTime = neurodiverseTime();

  const handleNavClick = useCallback(
    (path: string) => {
      if (!path) return;

      // If user is under heavy load, give a small delay
      if (safeCognitiveLoad > 75) {
        setTimeout(() => router.push(path), 1200);
      } else {
        router.push(path);
      }
    },
    [router, safeCognitiveLoad],
  );

  const isActivePath = useCallback(
    (path: string) => {
      if (!pathname) return false;
      return pathname.includes(path);
    },
    [pathname],
  );

  return (
    <aside
      className={[
        'w-full md:w-72 lg:w-80 xl:w-96',
        'flex flex-col',
        'border-r border-slate-800/60',
        'bg-slate-950/80 backdrop-blur-xl',
        dyslexiaFont ? 'font-[OpenDyslexic]' : '',
        emotionalStyles.background,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label="Profile navigation and emotional status"
    >
      {/* Header area */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-800/60">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-50">
              {session?.user?.name ?? 'Traveler'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {session?.user?.email ?? 'Signed in as guest'}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center px-3 py-1.5 text-xs rounded-full bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/40 transition-colors"
          >
            <span className="mr-1.5">⏏</span>
            Log out
          </button>
        </div>

        {/* Voice + time row */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <VoiceStatus />
            <span>{voice?.statusMessage ?? 'Voice ready when you are.'}</span>
          </div>
          <span aria-label="Neurodiverse friendly time hint">{neuroTime}</span>
        </div>
      </div>

      {/* Heal / wellbeing */}
      <div className="px-4 pt-3 pb-2 border-b border-slate-800/60">
        <HealMonitor />
      </div>

      {/* Navigation list */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1" aria-label="Profile sections">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(item.path);
          const baseClasses =
            'flex items-center px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950';

          const activeClasses = active
            ? 'bg-sky-500/15 text-sky-100 border border-sky-500/40'
            : 'text-slate-300 hover:bg-slate-800/60 border border-transparent';

          const disabledClasses = item.disabled
            ? 'opacity-50 cursor-not-allowed'
            : '';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => !item.disabled && handleNavClick(item.path)}
              className={[baseClasses, activeClasses, disabledClasses]
                .filter(Boolean)
                .join(' ')}
              aria-label={item.ariaLabel}
              aria-disabled={item.disabled || undefined}
              aria-current={active ? 'page' : undefined}
            >
              <span className="mr-3 text-lg" aria-hidden="true">
                {item.icon}
              </span>
              <span className="flex-1 text-left">{item.label}</span>
              {item.disabled && (
                <span className="ml-2 text-[10px] uppercase tracking-wide text-slate-400">
                  Coming soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Cognitive load helper */}
      {safeCognitiveLoad > 65 && (
        <div className="mt-2 mb-3 px-4">
          <div className="p-3 bg-yellow-100/10 border border-yellow-500/40 rounded-lg text-xs text-yellow-100/90 flex items-start">
            <span className="mr-2 text-lg" aria-hidden="true">
              🌿
            </span>
            <div>
              <p className="font-medium">Take your time, traveler.</p>
              <p className="mt-0.5">
                We&apos;ll keep your place warm while you breathe, blink, or make a tea.
              </p>
            </div>
          </div>

          {/* Simple cognitive load meter */}
          <div className="mt-2 flex items-center text-[11px] text-slate-400">
            <span className="mr-2">Cognitive load</span>
            <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full ${
                  safeCognitiveLoad > 85
                    ? 'bg-red-500'
                    : safeCognitiveLoad > 65
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                } transition-all duration-300`}
                style={{ width: `${safeCognitiveLoad}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

// Navigation item types
type NavItem = {
  id: string;
  label: string;
  icon: string;
  path: string;
  ariaLabel: string;
  voiceCommand: string;
  disabled?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    id: 'bookings',
    label: 'My Bookings',
    icon: '📚',
    path: '/profile/bookings',
    ariaLabel: 'View your travel bookings',
    voiceCommand: 'go to bookings',
  },
  {
    id: 'preferences',
    label: 'Travel Preferences',
    icon: '🎛️',
    path: '/profile/preferences',
    ariaLabel: 'Edit your travel preferences',
    voiceCommand: 'go to preferences',
  },
  {
    id: 'rewards',
    label: 'Rewards & Perks',
    icon: '🎁',
    path: '/profile/rewards',
    ariaLabel: 'View your rewards and perks',
    voiceCommand: 'go to rewards',
  },
  {
    id: 'recommendations',
    label: 'Your Recommendations',
    icon: '✨',
    path: '/profile/recommendations',
    ariaLabel: 'View your personalised recommendations',
    voiceCommand: 'go to recommendations',
  },
  {
    id: 'forum',
    label: 'Community Forum',
    icon: '💬',
    path: '/forum',
    ariaLabel: 'Visit the travel community forum',
    voiceCommand: 'go to forum',
  },
  {
    id: 'support',
    label: 'Support & Help',
    icon: '🛟',
    path: '/support',
    ariaLabel: 'Get support and help',
    voiceCommand: 'go to support',
  },
];

export default ProfileSidebar;
