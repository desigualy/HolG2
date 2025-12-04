// app/Profile/index/ProfileNavigation.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useVoiceNavigation } from '@/hooks/accessibility/useVoiceNav';
import { applyToneSofteners } from '@/lib/emotional/tone';

const NAV_ITEMS = [
  { path: '/Profile', label: 'Dashboard', emotion: 'neutral' },
  { path: '/Profile/bookings', label: 'My Bookings', emotion: 'calm' },
  { path: '/Profile/history', label: 'Travel History', emotion: 'nostalgic' },
  { path: '/Profile/preferences', label: 'Preferences', emotion: 'thoughtful' },
  { path: '/Profile/rewards', label: 'Rewards', emotion: 'rewarding' },
  { path: '/Profile/security', label: 'Security', emotion: 'protective' },
];

// Simple fallback icon renderer
function Icon({ name }: { name: string }) {
  return (
    <span className="text-base opacity-70">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export default function ProfileNavigation({
  cognitiveLoad,
}: {
  cognitiveLoad: number;
}) {
  const pathname = usePathname();
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  // Correct voice navigation hook shape
  const { registerCommand } = useVoiceNavigation();

  // Register voice commands
  useEffect(() => {
    NAV_ITEMS.forEach((item) => {
      registerCommand(`go to ${item.label.toLowerCase()}`, () => {
        window.location.href = item.path;
      });
    });
  }, [registerCommand]);

  // Tone softening uses numeric cognitive load
  const getFilterLabel = (label: string) =>
    applyToneSofteners(label, cognitiveLoad + currentLoad);

  return (
    <nav className="mt-6">
      <ul className="space-y-2">
        {NAV_ITEMS.map((item) => (
          <li key={item.path}>
            <Link
              href={item.path}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                pathname === item.path
                  ? 'bg-soft-accent-bg text-soft-accent font-medium'
                  : 'hover:bg-soft-gray-100'
              } ${isDyslexic ? 'font-dyslexia' : 'font-sans'}`}
            >
              <Icon name={item.emotion} />
              <span>{getFilterLabel(item.label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
