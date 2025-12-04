// components/Profile/WatchlistTab.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  SessionContext,
  EmotionalResonanceContext,
  VoiceContext,
  ThemeContext,
} from '@/context';
import { useDyslexiaFont, useVoiceNav } from '@/hooks/accessibility';
import { useCognitiveLoad } from '@/hooks/cognitive';
import { useSoulprintContinuity } from '@/hooks/soulprint';
import { useWatchlist } from '@/hooks/profile';
import { VoiceStatus } from '@/components/voice';
import DogsBodLoader from '@/components/DogsBod-i';
import HealMonitor from '@/components/He@l';
import { applyEmotionalStyling } from '@/lib/emotional';
import emotionalTruncate from '@/utils/emotionalTruncate';
import type { WatchlistDestination } from '@/types/holiday';

// Local resonance indicator – compact + full variants
interface ResonanceIndicatorProps {
  level: number;
  compact?: boolean;
}

const ResonanceIndicator: React.FC<ResonanceIndicatorProps> = ({
  level,
  compact,
}) => {
  const safeLevel = Math.max(0, Math.min(100, Math.round(level || 0)));
  const intensity =
    safeLevel >= 75
      ? 'bg-emerald-500'
      : safeLevel >= 40
      ? 'bg-amber-400'
      : 'bg-rose-400';

  const widthClass = compact ? 'w-12' : 'w-20';

  return (
    <div
      className={`flex items-center justify-end ${
        compact ? 'text-[10px]' : 'text-xs'
      }`}
      aria-label={`Emotional resonance ${safeLevel}%`}
    >
      <div
        className={`h-2 rounded-full overflow-hidden bg-black/20 ${widthClass}`}
      >
        <div
          className={`h-full ${intensity} transition-all duration-300`}
          style={{ width: `${safeLevel}%` }}
        />
      </div>
      {!compact && <span className="ml-1">{safeLevel}%</span>}
    </div>
  );
};

// Make description length responsive to cognitive load
const getDescriptionMaxLength = (baseMax: number, load: number): number => {
  if (load > 85) return Math.round(baseMax * 0.45);
  if (load > 70) return Math.round(baseMax * 0.65);
  if (load > 55) return Math.round(baseMax * 0.85);
  return baseMax;
};

// Format the date a destination was added – stable string output
const formatAddedDate = (value: string | Date | undefined): string => {
  if (!value) return 'Recently added';

  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return 'Recently added';
  }

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const WatchlistTab: React.FC = () => {
  // Cast contexts through any to silence ServerContextJSONValue noise while keeping runtime behaviour
  const { user } = useContext(SessionContext as any) as any;
  const { resonanceLevel, emotionalState } = useContext(
    EmotionalResonanceContext as any,
  ) as any;
  const { isVoiceActive, registerVoiceCommands } = useContext(
    VoiceContext as any,
  ) as any;
  const { theme } = useContext(ThemeContext as any) as any;
  const { dyslexiaFontEnabled } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();
  const { ensureContinuity } = useSoulprintContinuity();
  const voiceNav = useVoiceNav(); // if it’s a no-op, harmless; keeps hook wired

  // Watchlist data management
  const {
    destinations,
    loading,
    error,
    removeDestination,
    refreshWatchlist,
    reorderingInProgress,
  } = useWatchlist(user?.id);

  // State for voice interactions
  const [activeVoiceId, setActiveVoiceId] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<{
    type: string;
    destination: string;
  } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Emotional styling
  const containerStyle = applyEmotionalStyling(emotionalState, {
    base: 'p-4 transition-all duration-700 ease-soft',
    resonanceLevel,
  });

  const cardStyle = applyEmotionalStyling(emotionalState, {
    base: 'rounded-xl border bg-opacity-20 p-4 mb-4 transition-all duration-500',
    resonanceLevel,
  });

  // Optional: ensure continuity when user + watchlist are present
  useEffect(() => {
    if (user?.id) {
      try {
        ensureContinuity?.(user.id, 'watchlist');
      } catch {
        // If implementation differs, fail silent – no runtime crash
      }
    }
  }, [user?.id, ensureContinuity]);

  // Register voice commands
  useEffect(() => {
    if (!destinations || !isVoiceActive) return;

    const commands: Record<string, () => void> = {};

    // Global commands
    commands['refresh watchlist'] = () => refreshWatchlist();
    commands['clear watchlist'] = () => {
      if (destinations.length > 0) {
        destinations.forEach((dest: WatchlistDestination) =>
          removeDestination(dest.id),
        );
      }
    };

    // Destination-specific commands
    destinations.forEach((destination: WatchlistDestination) => {
      const safeName = destination.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '');
      commands[`remove ${safeName}`] = () => handleRemove(destination.id);
      commands[`view ${safeName}`] = () => window.open(destination.url, '_blank');
      commands[`details ${safeName}`] = () =>
        setExpandedId((expId: string | null) =>
          expId === destination.id ? null : destination.id,
        );
    });

    registerVoiceCommands(commands);

    return () => {
      // If VoiceContext handles unregistering internally, no-op here
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    destinations,
    isVoiceActive,
    registerVoiceCommands,
    refreshWatchlist,
    removeDestination,
  ]);

  // Handle destination removal with emotional confirmation
  const handleRemove = useCallback(
    async (id: string) => {
      setActiveVoiceId(id);
      const destination = destinations.find(
        (d: WatchlistDestination) => d.id === id,
      );

      // Apply cognitive delay if under load
      if (cognitiveLoad > 60) {
        await new Promise(resolve => setTimeout(resolve, 800));
      }

      removeDestination(id);
      setLastAction({
        type: 'remove',
        destination: destination?.name || 'destination',
      });

      // Reset voice highlight
      setTimeout(() => setActiveVoiceId(null), 1500);
    },
    [destinations, removeDestination, cognitiveLoad],
  );

  // Error recovery with emotional support
  const handleRetry = useCallback(() => {
    refreshWatchlist();
    setLastAction({ type: 'retry', destination: 'watchlist' });
  }, [refreshWatchlist]);

  // Skip rendering during high cognitive load
  if (cognitiveLoad > 90) {
    return (
      <div className="p-6 text-center">
        <HealMonitor />
        <p className="mt-4 text-lg opacity-90">
          Your watchlist is resting safely
        </p>
        <p className="mt-2 text-sm opacity-75">
          We&apos;ll restore it when things calm down
        </p>
      </div>
    );
  }

  // Empty state with encouragement
  if (!loading && !error && destinations.length === 0) {
    return (
      <div className={`${containerStyle} text-center py-12`}>
        <div className="text-6xl mb-4" aria-hidden="true">
          🌌
        </div>
        <h2 className="text-xl font-semibold mb-2">Your Watchlist is Serene</h2>
        <p className="mb-6 opacity-90 max-w-md mx-auto">
          Places you&apos;re dreaming about will appear here. Take your time
          exploring.
        </p>
        <button
          onClick={() => {
            window.location.href = '/destinations';
          }}
          className="px-6 py-3 rounded-full bg-blue-100 bg-opacity-50 border border-blue-200 hover:bg-opacity-70 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
          aria-label="Explore destinations to add to your watchlist"
        >
          Explore Destinations
        </button>
      </div>
    );
  }

  return (
    <div
      className={`${containerStyle} ${
        dyslexiaFontEnabled ? 'font-dyslexia' : 'font-sans'
      }`}
      data-soulprint="safe"
    >
      {/* Status indicators */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <ResonanceIndicator level={resonanceLevel} />
          <h1 className="text-xl ml-3 font-semibold">Destination Watchlist</h1>
        </div>
        {isVoiceActive && <VoiceStatus />}
      </div>

      {/* Action feedback */}
      {lastAction && (
        <div className="mb-4 p-3 rounded-lg bg-green-100 bg-opacity-30 border border-green-200 border-opacity-50 transition-opacity duration-1000">
          {lastAction.type === 'remove'
            ? `Removed ${lastAction.destination} from your watchlist`
            : `Refreshing your watchlist...`}
        </div>
      )}

      {/* Loading state */}
      {loading && !reorderingInProgress && (
        <div className="py-8 flex flex-col items-center">
          <DogsBodLoader />
          <p className="mt-4 opacity-80">
            Gathering your watched destinations...
          </p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className={`${cardStyle} border-red-200 bg-red-50 bg-opacity-20`}>
          <div className="text-4xl mb-3 text-center" aria-hidden="true">
            ⚠️
          </div>
          <h2 className="text-lg font-medium text-center mb-2">
            Connection Interrupted
          </h2>
          <p className="text-center mb-4 opacity-90">
            We couldn&apos;t load your watchlist. Would you like to try again?
          </p>
          <div className="flex justify-center">
            <button
              onClick={handleRetry}
              className="px-4 py-2 rounded-lg bg-blue-100 bg-opacity-50 hover:bg-opacity-70 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300"
              aria-label="Retry loading watchlist"
              disabled={loading}
            >
              {loading ? 'Trying...' : 'Try Again'}
            </button>
          </div>
        </div>
      )}

      {/* Watchlist items */}
      {!loading && !error && destinations.length > 0 && (
        <div className="space-y-4">
          {destinations.map((destination: WatchlistDestination) => {
            const isExpanded = expandedId === destination.id;
            const baseMaxLength = isExpanded ? 160 : 80;
            const maxLength = getDescriptionMaxLength(
              baseMaxLength,
              cognitiveLoad,
            );

            return (
              <div
                key={destination.id}
                className={`${cardStyle} ${
                  activeVoiceId === destination.id
                    ? 'ring-2 ring-blue-400 ring-opacity-50'
                    : 'border-gray-200'
                } ${
                  cognitiveLoad > 70
                    ? 'bg-white bg-opacity-90'
                    : 'bg-white bg-opacity-70'
                }`}
                aria-labelledby={`destination-${destination.id}`}
              >
                <div className="flex">
                  <div className="flex-shrink-0 mr-4">
                    <div
                      className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex-grow">
                    <div className="flex justify-between items-start">
                      <h3
                        id={`destination-${destination.id}`}
                        className="font-medium text-lg mb-1"
                      >
                        {destination.name}
                      </h3>
                      <span className="text-sm opacity-80">
                        {formatAddedDate(destination.addedDate)}
                      </span>
                    </div>

                    <p className="text-sm opacity-90 mb-3">
                      {emotionalTruncate(destination.description ?? '', {
                        maxLength,
                        preferSentenceBoundary: cognitiveLoad < 85,
                      })}
                    </p>

                    {destination.tags && destination.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {destination.tags
                          .slice(0, cognitiveLoad > 70 ? 2 : 4)
                          .map((tag: string) => (
                            <span
                              key={tag}
                              className="px-2 py-1 text-xs rounded-full bg-blue-100 bg-opacity-40"
                            >
                              {tag}
                            </span>
                          ))}
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="font-medium">
                        {destination.price
                          ? `£${destination.price.toLocaleString()}`
                          : 'Price unavailable'}
                      </span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() =>
                            window.open(destination.url, '_blank')
                          }
                          className="px-3 py-1 text-sm rounded-lg bg-green-100 bg-opacity-50 hover:bg-opacity-70 transition-colors focus:outline-none focus:ring-2 focus:ring-green-300"
                          aria-label={`View details for ${destination.name}`}
                        >
                          View
                        </button>
                        <button
                          onClick={() =>
                            setExpandedId(
                              isExpanded ? null : destination.id,
                            )
                          }
                          className="px-3 py-1 text-sm rounded-lg bg-blue-100 bg-opacity-40 hover:bg-opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300"
                          aria-label={`Toggle more details for ${destination.name}`}
                        >
                          {isExpanded ? 'Less' : 'More'}
                        </button>
                        <button
                          onClick={() => handleRemove(destination.id)}
                          className="px-3 py-1 text-sm rounded-lg bg-red-100 bg-opacity-40 hover:bg-opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-red-300"
                          aria-label={`Remove ${destination.name} from watchlist`}
                          disabled={reorderingInProgress}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cognitive load helper */}
      {cognitiveLoad > 65 && destinations.length > 3 && (
        <div className="mt-6 p-3 bg-yellow-100 bg-opacity-20 rounded-lg text-center text-sm">
          <p className="flex items-center justify-center">
            <span className="mr-2">🌱</span>
            Your watchlist is preserved safely. Take breaks as needed.
          </p>
        </div>
      )}
    </div>
  );
};

export default WatchlistTab;
