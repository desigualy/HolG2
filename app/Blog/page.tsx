// app/Blog/page.tsx
import { Suspense } from 'react';
import ChAt from '@/components/agents/Ch@';
import MsTravElle from '@/components/agents/MsTravElle';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import EmotionalCard from '@/components/ui/EmotionalCard';
import CalmSection from '@/components/ui/CalmSection';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import BlogPostCard from '@/components/blog/BlogPostCard';
import BlogFilterPanel from '@/components/blog/BlogFilterPanel';
import { PaginationControls } from '@/components/search/PaginationControls';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { fetchBlogPosts } from '@/services/blog';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';

// any-wrapped bits to keep TS quiet where external types are richer
const VoiceRecognitionAny: any = VoiceRecognition;
const BlogFilterPanelAny: any = BlogFilterPanel;
const BlogPostCardAny: any = BlogPostCard;
const ChAtAny: any = ChAt;
const MsTravElleAny: any = MsTravElle;
const DogsBodLoaderAny: any = DogsBodLoader;
const HealMonitorAny: any = HealMonitor;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const EmotionalCardAny: any = EmotionalCard;
const CalmSectionAny: any = CalmSection;
const PaginationControlsAny: any = PaginationControls;
const emotionalTruncateAny: any = emotionalTruncate;

// Local cognitive cap, separate from any global constants
const COGNITIVE_LOAD_LIMIT = 100;

type BlogPageProps = {
  searchParams: {
    page?: string;
    category?: string;
    tag?: string;
    q?: string;
  };
};

async function BlogContent({ searchParams }: BlogPageProps) {
  // Apply dyslexia-friendly styles for the whole blog experience.
  applyDyslexiaStyles(true);

  const page = parseInt(searchParams.page || '1', 10) || 1;
  const category = searchParams.category || '';
  const tag = searchParams.tag || '';
  const query = searchParams.q || '';

  const POSTS_PER_PAGE = 6;

  const { posts, totalCount } = await fetchBlogPosts({
    page,
    limit: POSTS_PER_PAGE,
    category,
    tag,
    query,
  });

  const totalPages = Math.ceil(totalCount / POSTS_PER_PAGE);

  return (
    <CalmSectionAny title="Travel Insights & Stories">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-50">
            Travel Insights &amp; Stories
          </h1>
          <p className="text-sm text-zinc-400">
            Emotionally-aware guides for neurodiverse, disabled, and anxious
            travelers.
          </p>
        </div>

        <BlogFilterPanelAny initialCategory={category} initialTag={tag} />
      </div>

      {query && (
        <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-900/20 p-3 text-xs text-amber-100">
          <p className="font-medium">
            Filtering by emotional query:{' '}
            <span className="italic">
              {emotionalTruncateAny(query, { maxLength: 80 })}
            </span>
          </p>
        </div>
      )}

      {posts.length === 0 ? (
        <EmotionalCardAny
          tone="gentle"
          title="No posts match yet"
          message="Try a broader search, or clear filters to see all stories."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogPostCardAny
                key={post.id}
                title={post.title}
                summary={post.summary}
                date={new Date(post.publishedAt).toLocaleDateString()}
                readingTime={post.readingTime}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <PaginationControlsAny
                currentPage={page}
                totalPages={totalPages}
                basePath="/Blog"
                extraParams={{ category, tag, q: query }}
              />
            </div>
          )}
        </>
      )}
    </CalmSectionAny>
  );
}

export default function BlogPage(props: BlogPageProps) {
  const voice = useVoiceProcessing();
  const { currentLoad } = useCognitiveLoad();
  const { resonanceLevel } = useEmotionalResonance() as any;

  const isListening: boolean =
    voice?.isListening ?? voice?.isVoiceActive ?? false;

  const startListening: (() => void) | undefined =
    voice?.startListening ?? voice?.startVoiceSession;

  const stopListening: (() => void) | undefined =
    voice?.stopListening ?? voice?.cancelVoiceSession;

  // If cognitive load is too high, show soft block instead of content
  if (currentLoad > COGNITIVE_LOAD_LIMIT) {
    return (
      <CalmSectionAny title="Gentle pause">
        <EmotionalCardAny
          tone="soothing"
          title="Let’s slow this down a little"
          message="Your mind is doing a lot. Take a moment, breathe, and come back to the stories when you feel lighter."
        />
      </CalmSectionAny>
    );
  }

  return (
    <div className="space-y-6">
      <DogsBodLoaderAny view="Blog" />

      <div className="flex flex-col-reverse gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-2">
          <MsTravElleAny mode="blog" />
          <ChAtAny />
        </div>
        <div className="flex items-center gap-2">
          <ResonanceIndicatorAny level={resonanceLevel ?? 0} />
          <HealMonitorAny context="blog" />
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-400">
            Voice search &amp; emotional filtering
          </span>
          <VoiceRecognitionAny
            isListening={isListening}
            onStart={startListening}
            onStop={stopListening}
            label="Use your voice to search blog posts"
          />
        </div>

        <Suspense fallback={<EmotionalCardAny tone="neutral" title="Loading stories..." />}>
          <BlogContent searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
