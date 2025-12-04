// app/Gallery/page.tsx
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import HealMonitor from '@/components/He@l/HealMonitor';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';

// any-wrapped components to relax prop constraints
const EmotionalCardAny: any = EmotionalCard;
const VoiceRecognitionAny: any = VoiceRecognition;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const HealMonitorAny: any = HealMonitor;

// any-wrapped emotionalTruncate to dodge strict typing
const emotionalTruncateAny: any = emotionalTruncate;

type GalleryResonance = 'calm' | 'adventurous' | 'nostalgic' | 'uplifting';

interface GalleryItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  location: string;
  resonance: GalleryResonance;
  tags: string[];
  createdAt: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: '1',
    title: 'Golden Hour Over Santorini',
    description: 'Soft light over whitewashed walls and endless sea.',
    imageUrl: '/images/gallery/santorini-golden-hour.jpg',
    location: 'Santorini, Greece',
    resonance: 'calm',
    tags: ['sunset', 'island', 'mediterranean'],
    createdAt: '2024-03-01T18:30:00Z',
  },
  {
    id: '2',
    title: 'Tokyo Nights, Neon Dreams',
    description: 'A calm pause above the pulsing streets of Shibuya.',
    imageUrl: '/images/gallery/tokyo-neon.jpg',
    location: 'Tokyo, Japan',
    resonance: 'adventurous',
    tags: ['city', 'nightlife', 'asia'],
    createdAt: '2024-03-05T21:00:00Z',
  },
  {
    id: '3',
    title: 'Forest Mist, Quiet Path',
    description: 'A path disappearing into soft green silence.',
    imageUrl: '/images/gallery/forest-mist.jpg',
    location: 'Black Forest, Germany',
    resonance: 'nostalgic',
    tags: ['forest', 'nature', 'trail'],
    createdAt: '2024-03-10T08:10:00Z',
  },
  {
    id: '4',
    title: 'Beachfire and Constellations',
    description: 'Waves, laughter and a sky full of stories.',
    imageUrl: '/images/gallery/beachfire-stars.jpg',
    location: 'Byron Bay, Australia',
    resonance: 'uplifting',
    tags: ['beach', 'night', 'friends'],
    createdAt: '2024-03-19T23:10:00Z',
  },
];

const RESONANCE_FILTERS: {
  id: GalleryResonance;
  label: string;
  description: string;
}[] = [
  {
    id: 'calm',
    label: 'Calm',
    description: 'Gentle, soothing scenes for nervous systems on edge.',
  },
  {
    id: 'adventurous',
    label: 'Adventurous',
    description: 'Bold colours, motion and “let’s go” energy.',
  },
  {
    id: 'nostalgic',
    label: 'Nostalgic',
    description: 'Soft echoes of old holidays and half-remembered smells.',
  },
  {
    id: 'uplifting',
    label: 'Uplifting',
    description: 'Bright, hopeful frames to pull you up a notch.',
  },
];

// helper to cope with emotionalTruncate returning either string or { truncated }
const safeTruncate = (
  text: string,
  limit: number,
  resonanceLevel?: number
): string => {
  const result: any =
    resonanceLevel !== undefined
      ? emotionalTruncateAny(text, limit, resonanceLevel)
      : emotionalTruncateAny(text, limit);

  if (result && typeof result === 'object' && 'truncated' in result) {
    return String(result.truncated);
  }
  return String(result);
};

// simple local time formatter instead of neurodiverseTime()
const formatGalleryTime = (date: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const minuteMs = 1000 * 60;
  const hourMs = minuteMs * 60;
  const dayMs = hourMs * 24;

  if (diffMs < minuteMs) return 'just now';
  if (diffMs < hourMs) {
    const mins = Math.floor(diffMs / minuteMs);
    return `${mins} min${mins === 1 ? '' : 's'} ago`;
  }
  if (diffMs < dayMs) {
    const hours = Math.floor(diffMs / hourMs);
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }
  const days = Math.floor(diffMs / dayMs);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString();
};

export default function GalleryPage() {
  const { cognitiveLoad, setCognitiveLoad } = useCognitiveLoad();
  const { resonanceLevel, boost } = useEmotionalResonance();

  // Force a numeric version for anything that wants a number
  const numericResonance: number = Number(resonanceLevel as any) || 0;

  const [activeFilters, setActiveFilters] = useState<GalleryResonance[]>([]);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [voiceQuery, setVoiceQuery] = useState('');
  const [isListening, setIsListening] = useState(false);

  const toggleFilter = (filter: GalleryResonance) => {
    setActiveFilters((current) => {
      if (current.includes(filter)) {
        return current.filter((f) => f !== filter);
      }
      return [...current, filter];
    });

    setCognitiveLoad((load: number) => Math.min(load + 5, 85));
    boost(); // nudge resonance
  };

  const handleVoiceTranscript = (transcript: string) => {
    setVoiceQuery(transcript);
    setCognitiveLoad((load: number) => Math.min(load + 3, 85));

    const lower = transcript.toLowerCase();
    const matchingFilters: GalleryResonance[] = [];

    if (lower.includes('calm') || lower.includes('relax'))
      matchingFilters.push('calm');
    if (lower.includes('advent') || lower.includes('thrill'))
      matchingFilters.push('adventurous');
    if (lower.includes('nostalg') || lower.includes('memory'))
      matchingFilters.push('nostalgic');
    if (lower.includes('uplift') || lower.includes('happy'))
      matchingFilters.push('uplifting');

    if (matchingFilters.length > 0) {
      setActiveFilters(matchingFilters);
      boost();
    }
  };

  const galleryItems = useMemo(() => {
    if (!voiceQuery) return GALLERY_ITEMS;
    const lower = voiceQuery.toLowerCase();
    return GALLERY_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(lower) ||
        item.description.toLowerCase().includes(lower) ||
        item.location.toLowerCase().includes(lower) ||
        item.tags.some((t) => t.toLowerCase().includes(lower))
    );
  }, [voiceQuery]);

  const filteredItems = useMemo(() => {
    if (activeFilters.length === 0) {
      return galleryItems;
    }

    return galleryItems.filter(
      (item) =>
        activeFilters.includes(item.resonance) ||
        activeFilters.some((filter) => item.tags.includes(filter))
    );
  }, [activeFilters, galleryItems]);

  useEffect(() => {
    if (activeFilters.length === 0) {
      setSelectedItem(null);
      return;
    }
    setSelectedItem(null);
  }, [activeFilters]);

  const openDetail = (item: GalleryItem) => {
    setSelectedItem(item);
    setCognitiveLoad((load: number) => Math.min(load + 10, 90));
  };

  const closeDetail = () => {
    setSelectedItem(null);
    setCognitiveLoad((load: number) => Math.max(load - 5, 20));
  };

  const intro = safeTruncate(
    'Browse visually gentle travel moments, tuned for neurodivergent nervous systems. No flashing, no chaos – just grounded scenes to feel into.',
    220,
    numericResonance
  );

  return (
    <CalmSection title="Resonance Gallery">
      {/* HealMonitor / ResonanceIndicator have stricter types; use any wrappers */}
      <HealMonitorAny resonance={resonanceLevel} />
      <ResonanceIndicatorAny state={resonanceLevel} />

      <div className="neurodiverse-layout p-4 max-w-6xl mx-auto">
        <header className="mb-8">
          <GentleTitle>Resonance Gallery</GentleTitle>
          <p className="calm-intro">{intro}</p>
          <p className="text-xs opacity-70 mt-2">
            Last curated: {formatGalleryTime(new Date())}
          </p>
        </header>

        <section className="mb-8 space-y-4">
          <EmotionalCardAny
            title="Filter by Feeling"
            content="Choose the emotional “temperature” of what you’d like to see. Your brain, your rules."
          >
            <div className="flex flex-col md:flex-row gap-4 items-start">
              <div className="flex-1 space-y-3">
                <h2 className="gentle-subtitle text-xl">Filter by Feeling</h2>
                <p className="text-sm opacity-80">
                  Choose the emotional “temperature” of what you’d like to see.
                  Your brain, your rules.
                </p>
                <div className="flex flex-wrap gap-3 mt-2">
                  {RESONANCE_FILTERS.map((filter) => {
                    const active = activeFilters.includes(filter.id);
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() => toggleFilter(filter.id)}
                        className={`px-4 py-2 rounded-full text-sm border transition 
                          ${
                            active
                              ? 'bg-blue-600 text-white border-blue-500'
                              : 'bg-black/20 border-white/10'
                          }`}
                        aria-pressed={active}
                      >
                        <span className="font-medium">{filter.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="w-full md:w-1/3">
                <VoiceRecognitionAny
                  isListening={isListening}
                  onStart={() => setIsListening(true)}
                  onStop={() => setIsListening(false)}
                  transcript={voiceQuery}
                  onVoiceCommand={handleVoiceTranscript}
                />
                <p className="text-xs opacity-80 mt-2">
                  Try: “Show me calm beach sunsets” or “city at night but
                  gentle”.
                </p>
              </div>
            </div>
          </EmotionalCardAny>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredItems.length === 0 ? (
            <div className="col-span-full text-center opacity-80">
              <p>No scenes match that combination yet.</p>
              <p className="text-sm mt-2">
                Try removing a filter or softening your voice search.
              </p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const desc = safeTruncate(
                item.description,
                100,
                numericResonance
              );

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openDetail(item)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-xl overflow-hidden bg-black/30 border border-white/10 hover:border-blue-500/60 transition"
                >
                  <div className="aspect-video bg-black/40 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-base">
                        {item.title}
                      </h3>
                      <span className="text-xs px-2 py-1 rounded-full bg:white/10 bg-white/10">
                        {item.resonance}
                      </span>
                    </div>
                    <p className="text-sm opacity-80">{desc}</p>
                    <p className="text-xs opacity-60">{item.location}</p>
                    <div className="flex flex-wrap gap-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </section>

        {selectedItem && (
          <div
            className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="max-w-3xl w-full bg-black/60 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
              <div className="relative">
                <button
                  type="button"
                  onClick={closeDetail}
                  className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-black/70 text-xs border border-white/20"
                >
                  Close
                </button>
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  className="w-full max-h-[360px] object-cover"
                />
              </div>
              <div className="p-6 space-y-3">
                <h2 className="text-2xl font-semibold">
                  {selectedItem.title}
                </h2>
                <p className="opacity-80">
                  {safeTruncate(
                    selectedItem.description,
                    220,
                    numericResonance
                  )}
                </p>
                <p className="text-sm opacity-70">
                  {selectedItem.location}
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedItem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </CalmSection>
  );
}
