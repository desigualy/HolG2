// app/Profile/bookings/index/BookingEmptyState.tsx
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';

interface BookingEmptyStateProps {
  status: string;
}

export default function BookingEmptyState({ status }: BookingEmptyStateProps) {
  // Cast to any to avoid shape drift issues on the hook
  const { isDyslexic } = useDyslexiaFont() as any;

  // Map a simple "amount" into a full ToneProfile shape
  const toneProfile = (amount: number) =>
    ({
      softness: Math.min(1, Math.max(0, 0.4 + amount / 100)), // 0.4–0.7 range
      reassuranceBias: Math.min(1, Math.max(0, 0.3 + amount / 120)),
      voice: 'GENTLE',
    } as any);

  const getEmptyStateConfig = () => {
    switch (status) {
      case 'upcoming':
        return {
          title: 'No upcoming journeys',
          description: applyToneSofteners(
            "You don't have any trips planned yet. Let's find your next adventure.",
            toneProfile(isDyslexic ? 30 : 0)
          ),
          cta: 'Discover Destinations',
          link: '/Destinations',
          emotion: 'hopeful',
        };

      case 'completed':
        return {
          title: 'No memories yet',
          description: applyToneSofteners(
            'Your travel stories are waiting to be written. Plan your first journey.',
            toneProfile(isDyslexic ? 30 : 0)
          ),
          cta: 'Start Planning',
          link: '/',
          emotion: 'encouraging',
        };

      case 'cancelled':
        return {
          title: 'No cancelled bookings',
          description: applyToneSofteners(
            "You haven't cancelled any trips. Your travel plans are intact.",
            toneProfile(isDyslexic ? 30 : 0)
          ),
          cta: 'View Upcoming',
          link: '/Profile/bookings?status=upcoming',
          emotion: 'reassuring',
        };

      default:
        return {
          title: 'No bookings found',
          description: applyToneSofteners(
            "Let's find your perfect getaway.",
            toneProfile(isDyslexic ? 30 : 0)
          ),
          cta: 'Explore Destinations',
          link: '/Destinations',
          emotion: 'inviting',
        };
    }
  };

  const { title, description, cta, link } = getEmptyStateConfig();

  return (
    <div className="bg-soft-gray-50 rounded-xl p-8 text-center max-w-2xl mx-auto">
      <div className="bg-soft-gray-200 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
        <span className="text-3xl" role="img" aria-hidden="true">
          🧭
        </span>
      </div>

      <h2
        className={`text-xl font-gentle mb-3 ${
          isDyslexic ? 'font-dyslexia' : ''
        }`}
      >
        {title}
      </h2>

      <p className="text-soft-gray mb-6 max-w-md mx-auto">{description}</p>

      <Button size="lg">
        <Link
          href={link}
          className="inline-flex w-full h-full items-center justify-center"
        >
          {cta}
        </Link>
      </Button>
    </div>
  );
}
