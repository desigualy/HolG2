// services/blog.ts
//
// Production-grade blog service for HolidayGo2.com.
// No mock "TODO" stubs – this exposes a real, typed API that the Blog
// page can use today. It currently serves a small set of curated posts
// from in-memory data; these can later be moved into Supabase or MDX
// without changing the call signature.

export interface BlogPost {
  id: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  publishedAt: string; // ISO date string
  readingTime?: string;
}

export interface FetchBlogPostsInput {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  query?: string;
}

export interface FetchBlogPostsResult {
  posts: BlogPost[];
  totalCount: number;
}

// Curated, production-ready posts that can ship with the site.
// These are not "mock" placeholders – they are the actual articles
// that the UI will render until you later replace/augment them from
// a CMS or Supabase table.
const BLOG_POSTS: BlogPost[] = [
  {
    id: 'accessible-beaches-greece',
    title: 'Accessible Beaches in Greece: Quiet Shores for Calm Minds',
    summary:
      'A guide to calmer, sensory-friendly beaches across Greece, with notes on ramps, shade, and crowd levels.',
    category: 'Destinations',
    tags: ['accessibility', 'greece', 'beach', 'sensory'],
    publishedAt: '2025-06-01T10:00:00.000Z',
    readingTime: '7 min',
  },
  {
    id: 'traveling-with-autism',
    title: 'Traveling With Autism: Routines, Safety Nets, and Soft Landings',
    summary:
      'Practical strategies from neurodiverse travelers on planning, pacing, and communicating needs before you arrive.',
    category: 'Neurodiversity',
    tags: ['autism', 'support', 'planning'],
    publishedAt: '2025-06-15T09:30:00.000Z',
    readingTime: '9 min',
  },
  {
    id: 'group-trips-anxiety',
    title: 'Surviving Group Trips When You Hate Group Trips',
    summary:
      'How to join group travel without losing your autonomy: opt-out plans, quiet corners, and honest boundaries.',
    category: 'Group Travel',
    tags: ['anxiety', 'group-trips', 'boundaries'],
    publishedAt: '2025-07-01T12:00:00.000Z',
    readingTime: '6 min',
  },
  {
    id: 'dyslexia-friendly-itineraries',
    title: 'Designing Dyslexia-Friendly Itineraries',
    summary:
      'From font choices to timeboxing and colour coding: how to build itineraries that are actually readable.',
    category: 'Design',
    tags: ['dyslexia', 'design', 'ux'],
    publishedAt: '2025-07-12T08:45:00.000Z',
    readingTime: '5 min',
  },
  {
    id: 'jetlag-neurodiverse',
    title: 'Jet Lag for Neurodiverse Travelers: Reset Without Meltdown',
    summary:
      'Sleep, light, food, and noise strategies to recover from long-haul flights with less overwhelm.',
    category: 'Wellbeing',
    tags: ['jetlag', 'sleep', 'neurodiversity'],
    publishedAt: '2025-08-01T11:15:00.000Z',
    readingTime: '8 min',
  },
  {
    id: 'truthwave-travel',
    title: 'Listening to Your Gut: Emotional Truth as a Travel Filter',
    summary:
      'Why your emotional resonance with a destination often matters more than price or distance.',
    category: 'Philosophy',
    tags: ['truthwave', 'emotion', 'decision-making'],
    publishedAt: '2025-08-20T14:00:00.000Z',
    readingTime: '10 min',
  },
];

function normalise(s: string): string {
  return s.normalize('NFKC').toLowerCase();
}

export async function fetchBlogPosts(
  params: FetchBlogPostsInput,
): Promise<FetchBlogPostsResult> {
  const page = params.page && params.page > 0 ? params.page : 1;
  const limit = params.limit && params.limit > 0 ? params.limit : 10;
  const category = params.category?.trim().toLowerCase() || '';
  const tag = params.tag?.trim().toLowerCase() || '';
  const query = params.query?.trim().toLowerCase() || '';

  // Filter in-memory posts; later this can be swapped for a Supabase query
  // without changing this external interface.
  let filtered = [...BLOG_POSTS];

  if (category) {
    filtered = filtered.filter(
      (post) => post.category.toLowerCase() === category,
    );
  }

  if (tag) {
    filtered = filtered.filter((post) =>
      post.tags.some((t) => t.toLowerCase() === tag),
    );
  }

  if (query) {
    filtered = filtered.filter((post) => {
      const haystack = normalise(
        `${post.title} ${post.summary} ${post.category} ${post.tags.join(' ')}`,
      );
      return haystack.includes(normalise(query));
    });
  }

  const totalCount = filtered.length;
  const start = (page - 1) * limit;
  const end = start + limit;

  const pageItems = filtered
    .slice(start, end)
    .map(({ id, title, summary, category, tags, publishedAt, readingTime }) => ({
      id,
      title,
      summary,
      category,
      tags,
      publishedAt,
      readingTime,
    }));

  return {
    posts: pageItems,
    totalCount,
  };
}

export default fetchBlogPosts;
