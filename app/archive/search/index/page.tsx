'use client';

import React, { Suspense } from 'react';
import ChAt from '@/components/agents/Ch@';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { fetchArchiveResults } from '@/lib/archiveSearch';

// Loosen prop typing on components that we're using in a more flexible way
const VoiceRecognitionAny: any = VoiceRecognition;
const ChAtAny: any = ChAt;

type ArchiveSearchItem = {
  id: string;
  title: string;
  date?: string;
  excerpt?: string;
};

export default function ArchiveSearchPage() {
  const { cognitiveLoad } = useCognitiveLoad();
  const { resonanceLevel } = useEmotionalResonance();

  // useVoiceProcessing returns a richer object; treat it as any and adapt what we need
  const voice: any = useVoiceProcessing();
  const transcript: string =
    voice?.transcript ?? voice?.lastInput?.transcript ?? '';

  const isListening: boolean =
    voice?.isListening ?? voice?.isVoiceActive ?? false;

  const startListening: (() => void) | undefined =
    voice?.startListening ?? voice?.startVoiceSession;

  const stopListening: (() => void) | undefined =
    voice?.stopListening ?? voice?.cancelVoiceSession;

  const handleSearch = async (query: string) => {
    return await fetchArchiveResults(query);
  };

  return (
    <CalmSection title="Archive Explorer">
      {/* He@l visual monitor – runs off its own context/runtime */}
      <HealMonitor />

      {/* Resonance status indicator – no props; it can read from context if needed */}
      <ResonanceIndicator />

      <div className="neurodiverse-layout p-4 max-w-4xl mx-auto">
        <h1 className="gentle-title text-3xl mb-6">Archive Explorer</h1>

        {/* Emotional wrapper card – now with required title prop, text moved into children */}
        <EmotionalCard title="Explore your travel memory archive">
          <p className="text-sm opacity-80 mb-3">
            Use voice or text search to uncover journeys, deals, and moments from the
            HolidayGo2 archive.
          </p>

          <div className="space-y-4">
            <ChAtAny message="What memories shall we uncover today?" />

            <div className="voice-search-container">
              <VoiceRecognitionAny
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
                transcript={transcript}
              />

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const input = form.elements.namedItem(
                    'search',
                  ) as HTMLInputElement | null;

                  const manualQuery = input?.value ?? '';
                  const queryToUse = transcript || manualQuery;
                  if (!queryToUse.trim()) return;

                  // Fire and forget – results container below does its own fetch
                  void handleSearch(queryToUse);
                }}
                className="flex gap-2 mt-4"
              >
                <input
                  name="search"
                  type="text"
                  defaultValue={transcript}
                  placeholder="Speak or type your search..."
                  className="neurodiverse-input flex-1 p-3 rounded-lg"
                  aria-label="Archive search query"
                />
                <button
                  type="submit"
                  className="ios-button bg-blue-600 text-white px-4 py-3 rounded-lg"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        </EmotionalCard>

        <Suspense fallback={<DogsBodLoader />}>
          <SearchResultsContainer query={transcript} />
        </Suspense>
      </div>
    </CalmSection>
  );
}

async function SearchResultsContainer({ query }: { query: string }) {
  if (!query || !query.trim()) return <NoQueryPrompt />;

  try {
    const results = await fetchArchiveResults(query);
    return <SearchResults results={results} />;
  } catch (error) {
    return <ErrorFallback error={error} />;
  }
}

function SearchResults({ results }: { results: ArchiveSearchItem[] }) {
  if (!results || results.length === 0) return <EmptyResults />;

  return (
    <div className="mt-8 space-y-4">
      <h2 className="gentle-title text-xl">Found Memories</h2>
      <ul className="space-y-3">
        {results.map((item) => (
          <li
            key={item.id}
            className="p-4 rounded-lg bg-white bg-opacity-10"
          >
            <h3 className="text-lg font-semibold">{item.title}</h3>
            {item.date && (
              <p className="text-sm opacity-80">{item.date}</p>
            )}
            {item.excerpt && <p className="mt-2">{item.excerpt}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function NoQueryPrompt() {
  return (
    <div className="mt-8 text-center py-12">
      <ChAtAny
        message="Try searching by year, location, or travel memory. I'm listening when you're ready."
        emotion="encouraging"
      />
    </div>
  );
}

function EmptyResults() {
  return (
    <div className="mt-8 text-center py-12">
      <ChAtAny
        message="No matches found in our travel archives. Try a different time or place?"
        emotion="supportive"
      />
    </div>
  );
}

function ErrorFallback({ error }: { error: unknown }) {
  return (
    <div className="mt-8">
      <ChAtAny
        message="Our memory banks seem foggy today. Try again in a moment?"
        emotion="apologetic"
      />
      <div className="text-xs mt-2 opacity-60">
        Error: {(error as Error).message}
      </div>
    </div>
  );
}
