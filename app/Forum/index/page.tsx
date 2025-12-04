// app/Forum/index/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import GentleTitle from '@/components/ui/GentleTitle';
import EmotionalCard from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceStatus from '@/components/voice/VoiceStatus';
import AgentAvatar from '@/components/agents/AgentAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import CalmSection from '@/components/ui/CalmSection';
import { cn } from '@/lib/utils';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { useTrollScan } from '@/hooks/useTrollScan';
import type { EmotionalState } from '@/utils/time';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type TopicCategory =
  | 'Destinations'
  | 'Accessibility'
  | 'Group Trips'
  | 'Neurodiversity'
  | 'Mental Health'
  | 'Community'
  | 'Agents'
  | 'VoiceFirst'
  | 'Deals'
  | 'Off-grid';

interface Topic {
  id: string;
  title: string;
  category: TopicCategory;
  author: string;
  replies: number;
  views: number;
  lastReply: Date;
  tags: string[];
  pinned?: boolean;
  featured?: boolean;
  emotionalTone?: 'calm' | 'concerned' | 'excited' | 'venting' | 'support';
  voicePrompt?: string;
}

interface CategoryConfig {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  route: string;
}

interface QuickFilter {
  id: string;
  label: string;
  description: string;
  filter: (topic: Topic) => boolean;
}

// -----------------------------------------------------------------------------
// Mock topics - In production this will be backed by the forum service
// -----------------------------------------------------------------------------

const TOPICS: Topic[] = [
  {
    id: 't-123',
    title: 'Best accessible beaches in Greece?',
    category: 'Destinations',
    author: 'TravelerJane',
    replies: 24,
    views: 312,
    lastReply: new Date(Date.now() - 2 * 60 * 60 * 1000),
    tags: ['accessibility', 'beach', 'Greece'],
    pinned: true,
    featured: true,
    emotionalTone: 'calm',
    voicePrompt: 'Find accessible beaches in Greece threads',
  },
  {
    id: 't-124',
    title: 'Coping with airport overwhelm – what actually helps?',
    category: 'Neurodiversity',
    author: 'OverloadedAtGates',
    replies: 56,
    views: 498,
    lastReply: new Date(Date.now() - 30 * 60 * 1000),
    tags: ['airports', 'sensory', 'overwhelm'],
    pinned: false,
    featured: true,
    emotionalTone: 'support',
    voicePrompt: 'Airport overwhelm coping strategies',
  },
  {
    id: 't-125',
    title: 'Group trip for quiet, bookish introverts?',
    category: 'Group Trips',
    author: 'IntrovertExplorer',
    replies: 19,
    views: 221,
    lastReply: new Date(Date.now() - 5 * 60 * 60 * 1000),
    tags: ['group trips', 'introverts', 'quiet'],
    emotionalTone: 'calm',
    voicePrompt: 'Find introvert-friendly group trips',
  },
  {
    id: 't-126',
    title: 'Is it safe to travel solo with panic disorder?',
    category: 'Mental Health',
    author: 'TryingMyBest',
    replies: 42,
    views: 623,
    lastReply: new Date(Date.now() - 24 * 60 * 60 * 1000),
    tags: ['mental health', 'solo travel', 'safety'],
    emotionalTone: 'concerned',
    voicePrompt: 'Solo travel with panic disorder experiences',
  },
  {
    id: 't-127',
    title: 'How to explain my sensory needs to friends I travel with?',
    category: 'Neurodiversity',
    author: 'MaskingLess',
    replies: 33,
    views: 287,
    lastReply: new Date(Date.now() - 6 * 60 * 60 * 1000),
    tags: ['communication', 'sensory', 'friends'],
    emotionalTone: 'support',
    voicePrompt: 'Explaining sensory needs when travelling with friends',
  },
  {
    id: 't-128',
    title: 'Quiet airline routes that avoid the chaos',
    category: 'Destinations',
    author: 'RouteOptimizer',
    replies: 12,
    views: 174,
    lastReply: new Date(Date.now() - 12 * 60 * 60 * 1000),
    tags: ['airlines', 'routes', 'quiet'],
    emotionalTone: 'calm',
    voicePrompt: 'Routes with quieter airports and flights',
  },
  {
    id: 't-129',
    title: 'Voice-first packing checklist ideas',
    category: 'VoiceFirst',
    author: 'CheckListWizard',
    replies: 14,
    views: 198,
    lastReply: new Date(Date.now() - 90 * 60 * 1000),
    tags: ['voice', 'packing', 'checklist'],
    emotionalTone: 'excited',
    voicePrompt: 'Voice-first packing checklist topic',
  },
  {
    id: 't-130',
    title: 'Budget vs Safety vs Sensory costs',
    category: 'Deals',
    author: 'CostOfComfort',
    replies: 38,
    views: 341,
    lastReply: new Date(Date.now() - 18 * 60 * 60 * 1000),
    tags: ['budget', 'safety', 'sensory', 'tradeoffs'],
    emotionalTone: 'concerned',
    voicePrompt: 'Discussions about trading cost for comfort and safety',
  },
  {
    id: 't-131',
    title: 'Dyslexia-friendly travel apps',
    category: 'Resources',
    author: 'ReadEasy',
    replies: 15,
    views: 97,
    lastReply: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    tags: ['dyslexia', 'apps', 'reading'],
    emotionalTone: 'calm',
    voicePrompt: 'Recommendations for dyslexia-friendly travel apps',
  },
  {
    id: 't-132',
    title: 'Travel companions who get trauma triggers',
    category: 'Community',
    author: 'SoftStepsForward',
    replies: 51,
    views: 402,
    lastReply: new Date(Date.now() - 4 * 60 * 60 * 1000),
    tags: ['trauma', 'companions', 'safety'],
    emotionalTone: 'support',
    voicePrompt: 'Finding travel companions who understand trauma triggers',
  },
  {
    id: 't-133',
    title: 'Is Troll actually working? My experience so far',
    category: 'Agents',
    author: 'PatternWatcher',
    replies: 29,
    views: 263,
    lastReply: new Date(Date.now() - 7 * 60 * 60 * 1000),
    tags: ['Troll', 'moderation', 'agents'],
    emotionalTone: 'excited',
    voicePrompt: 'Feedback on Troll moderation agent',
  },
  {
    id: 't-134',
    title: 'Voice journaling about trips instead of writing',
    category: 'VoiceFirst',
    author: 'WordWeary',
    replies: 17,
    views: 143,
    lastReply: new Date(Date.now() - 9 * 60 * 60 * 1000),
    tags: ['voice', 'journaling', 'memory'],
    emotionalTone: 'calm',
    voicePrompt: 'Using voice journaling for travel memories',
  },
  {
    id: 't-135',
    title: 'Night trains vs early flights for anxious brains',
    category: 'Neurodiversity',
    author: 'SleepyNeuron',
    replies: 23,
    views: 211,
    lastReply: new Date(Date.now() - 11 * 60 * 60 * 1000),
    tags: ['sleep', 'transport', 'anxiety'],
    emotionalTone: 'concerned',
    voicePrompt: 'Night trains versus early flights for anxious travelers',
  },
  {
    id: 't-136',
    title: 'Best sensory-friendly city breaks in winter',
    category: 'Destinations',
    author: 'WinterCalm',
    replies: 18,
    views: 167,
    lastReply: new Date(Date.now() - 36 * 60 * 60 * 1000),
    tags: ['sensory-friendly', 'city break', 'winter'],
    emotionalTone: 'calm',
    voicePrompt: 'Sensory-friendly winter city break suggestions',
  },
  {
    id: 't-137',
    title: 'How Ch@ helped me reframe a cancelled trip',
    category: 'Agents',
    author: 'RescheduledButOkay',
    replies: 21,
    views: 189,
    lastReply: new Date(Date.now() - 10 * 60 * 60 * 1000),
    tags: ['Ch@', 'cancellation', 'reframing'],
    emotionalTone: 'support',
    voicePrompt: 'Using Ch@ to emotionally reframe cancelled travel plans',
  },
  {
    id: 't-138',
    title: 'Dealing with family who don’t “believe in” sensory needs',
    category: 'Community',
    author: 'NeedSoftness',
    replies: 47,
    views: 412,
    lastReply: new Date(Date.now() - 26 * 60 * 60 * 1000),
    tags: ['family', 'validation', 'sensory'],
    emotionalTone: 'venting',
    voicePrompt: 'Family who don’t believe in sensory needs discussion',
  },
  {
    id: 't-139',
    title: 'Off-grid getaways with solid emergency plans',
    category: 'Off-grid',
    author: 'PreparedWanderer',
    replies: 13,
    views: 132,
    lastReply: new Date(Date.now() - 72 * 60 * 60 * 1000),
    tags: ['off-grid', 'emergency', 'safety'],
    emotionalTone: 'calm',
    voicePrompt: 'Off-grid travel ideas with strong emergency planning',
  },
  {
    id: 't-140',
    title: 'Voice prompts that actually calm me down at airports',
    category: 'VoiceFirst',
    author: 'GateBreather',
    replies: 34,
    views: 298,
    lastReply: new Date(Date.now() - 14 * 60 * 60 * 1000),
    tags: ['airports', 'voice', 'calming'],
    emotionalTone: 'support',
    voicePrompt: 'Voice prompts to reduce airport anxiety',
  },
];

// -----------------------------------------------------------------------------
// Categories & filters
// -----------------------------------------------------------------------------

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'destinations',
    name: 'Destinations & routes',
    description: 'Where to go that matches your nervous system.',
    icon: <span>🧭</span>,
    route: '/forum/category/destinations',
  },
  {
    id: 'accessibility',
    name: 'Accessibility & logistics',
    description: 'Mobility, sensory access, and practical details.',
    icon: <span>♿</span>,
    route: '/forum/category/accessibility',
  },
  {
    id: 'group-trips',
    name: 'Group trips & companions',
    description: 'Structured journeys with shared expectations.',
    icon: <span>👥</span>,
    route: '/Forum/group-trips',
  },
  {
    id: 'neurodiversity',
    name: 'Neurodiversity & travel',
    description: 'ADHD, autism, dyslexia, and more.',
    icon: <span>🧠</span>,
    route: '/forum/category/neurodiversity',
  },
  {
    id: 'mental-health',
    name: 'Mental health & safety',
    description: 'Anxiety, panic, trauma, and nervous systems.',
    icon: <span>💚</span>,
    route: '/forum/category/mental-health',
  },
  {
    id: 'community',
    name: 'Travel community',
    description: 'Companions, stories, and shared victories.',
    icon: <span>🌍</span>,
    route: '/forum/category/community',
  },
  {
    id: 'agents',
    name: 'Agents & tools',
    description: 'Ch@, Ms Trav-Elle, Troll, and friends.',
    icon: <span>🤖</span>,
    route: '/forum/category/agents',
  },
  {
    id: 'voice-first',
    name: 'Voice-first travel',
    description: 'Planning and travelling without staring at screens.',
    icon: <span>🎙️</span>,
    route: '/forum/category/voice-first',
  },
  {
    id: 'deals',
    name: 'Deals & trade-offs',
    description: 'Balancing money, energy, and emotional cost.',
    icon: <span>💸</span>,
    route: '/forum/category/deals',
  },
  {
    id: 'off-grid',
    name: 'Off-grid & slow travel',
    description: 'Fewer notifications, more presence.',
    icon: <span>🏕️</span>,
    route: '/forum/category/off-grid',
  },
];

const QUICK_FILTERS: QuickFilter[] = [
  {
    id: 'high-support',
    label: 'High emotional support',
    description: 'Threads with caring responses and gentle tone.',
    filter: (topic) =>
      topic.emotionalTone === 'support' || topic.emotionalTone === 'calm',
  },
  {
    id: 'fast-replies',
    label: 'Fast replies',
    description: 'Recently active topics with multiple voices.',
    filter: (topic) => topic.replies >= 20,
  },
  {
    id: 'agent-insight',
    label: 'Agent insights',
    description: 'Discussions that mention agents like Ch@ or Troll.',
    filter: (topic) =>
      topic.tags.includes('Ch@') || topic.tags.includes('Troll'),
  },
  {
    id: 'sensory',
    label: 'Sensory-aware threads',
    description: 'Focused on sensory needs, overwhelm, and comfort.',
    filter: (topic) => topic.tags.includes('sensory'),
  },
];

// -----------------------------------------------------------------------------
// Components
// -----------------------------------------------------------------------------

const TopicCard: React.FC<{
  topic: Topic;
  formatTime: (date: Date) => string;
  onSelect: () => void;
}> = ({ topic, formatTime, onSelect }) => {
  const truncatedTitle = emotionalTruncate(topic.title, {
    maxLength: 70,
    emotionalState: topic.emotionalTone as EmotionalState,
  });

  const toneLabel = (() => {
    switch (topic.emotionalTone) {
      case 'calm':
        return 'Calm sharing';
      case 'concerned':
        return 'Concern & questions';
      case 'excited':
        return 'Excited energy';
      case 'venting':
        return 'Venting & validation';
      case 'support':
        return 'Supportive space';
      default:
        return 'Mixed tone';
    }
  })();

  return (
    <button
      className="w-full text-left"
      onClick={onSelect}
      aria-label={`Open topic: ${topic.title}`}
    >
      <EmotionalCard
        tone={
          topic.emotionalTone === 'calm'
            ? 'soothing'
            : topic.emotionalTone === 'support'
            ? 'supportive'
            : topic.emotionalTone === 'excited'
            ? 'energising'
            : 'balanced'
        }
        className="mb-3 hover:-translate-y-0.5 transition-transform"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              {topic.pinned && (
                <Badge
                  variant="outline"
                  className="border-gentle-focus text-gentle-focus text-[10px]"
                >
                  Pinned
                </Badge>
              )}
              {topic.featured && (
                <Badge
                  variant="outline"
                  className="border-amber-400 text-amber-700 text-[10px]"
                >
                  Featured
                </Badge>
              )}
            </div>
            <h3 className="font-medium text-sm sm:text-base">
              {truncatedTitle}
            </h3>
            <p className="text-xs text-soft-foreground">
              In {topic.category} • Started by {topic.author}
            </p>
            <div className="flex flex-wrap gap-2 mt-1">
              {topic.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-[10px] border-soft-divider"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          <div className="w-full sm:w-40 flex flex-col items-end justify-between gap-1">
            <div className="text-right text-xs text-soft-foreground">
              <div>
                {topic.replies} replies • {topic.views} views
              </div>
              <div>Last reply {formatTime(topic.lastReply)}</div>
            </div>
            <div className="text-[10px] text-gentle-focus">{toneLabel}</div>
          </div>
        </div>
      </EmotionalCard>
    </button>
  );
};

const TopicCardAny = TopicCard as any;
const AgentAvatarAny = AgentAvatar as any;

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

const ForumIndexPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'recent' | 'popular' | 'featured'>(
    'recent'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTopics, setFilteredTopics] = useState<any[]>([]);

  const voice = useVoiceProcessing() as any;
  const { speak, registerVoiceCommand, startListening } = voice;

  const { resonanceLevel } = useEmotionalResonance() as any;
  const { reduceLoad } = useCognitiveLoad();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const TOPIC_COUNT = TOPICS.length;

  useEffect(() => {
    setFilteredTopics(TOPICS);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    applyDyslexiaStyles();
  }, []);

  useEffect(() => {
    if (!voice || !registerVoiceCommand) return;

    registerVoiceCommand('open group trips', () => {
      router.push('/Forum/group-trips');
    });

    registerVoiceCommand('new forum post', () => {
      router.push('/Forum/new-post');
    });

    registerVoiceCommand('search forum', () => {
      handleVoiceSearch();
    });

    registerVoiceCommand('show support topics', () => {
      setActiveTab('featured');
      const supportive = TOPICS.filter(
        (t) =>
          t.emotionalTone === 'support' ||
          t.emotionalTone === 'calm' ||
          t.emotionalTone === 'excited'
      );
      setFilteredTopics(supportive);
    });
  }, [voice, registerVoiceCommand, router]);

  useEffect(() => {
    if (resonanceLevel > 0.8) {
      reduceLoad('forum-index');
    }
  }, [resonanceLevel, reduceLoad]);

  const formatTime = (date: Date) => {
    const diffMs = Date.now() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return `${diffMinutes} min ago`;
    }
    if (diffHours < 24) {
      return `${diffHours} hours ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'yesterday';
    return `${diffDays} days ago`;
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (!query) {
      setFilteredTopics(TOPICS);
      return;
    }

    const lower = query.toLowerCase();

    const results = TOPICS.filter(
      (topic) =>
        topic.title.toLowerCase().includes(lower) ||
        topic.category.toLowerCase().includes(lower) ||
        topic.tags.some((tag: string) => tag.toLowerCase().includes(lower))
    );

    setFilteredTopics(results);
  };

  const handleVoiceSearch = () => {
    speak(
      'What would you like to search for? Please speak your query after the tone.'
    );
    startListening();
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }, 1000);
  };

  const getFilteredTopics = () => {
    switch (activeTab) {
      case 'recent':
        return [...filteredTopics].sort(
          (a, b) => b.lastReply.getTime() - a.lastReply.getTime()
        );
      case 'popular':
        return [...filteredTopics].sort((a, b) => b.views - a.views);
      case 'featured':
        return filteredTopics.filter((topic) => topic.featured);
      default:
        return filteredTopics;
    }
  };

  const quickFilterTopics = (filter: QuickFilter) => {
    setActiveTab('recent');
    setFilteredTopics(TOPICS.filter(filter.filter));
  };

  const neuroTimings = getNeurodiverseTimings({
    baseDelay: 400,
    cognitiveLoad: 0.5,
    isSensitiveMode: true,
  });

  const { scanForTrolls, isScanning, trollAlerts } = useTrollScan();

  const handleTrollScan = () => {
    scanForTrolls({
      context: 'forum-index',
      emotionalState: 'curious',
      location: 'ForumIndexPage',
    });
  };

  const handleCreatePost = () => {
    router.push('/Forum/new-post');
  };

  return (
    <div className="min-h-screen bg-soft-page">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10">
        <div className="flex flex-col md:flex-row md:items-start gap-6 mb-8">
          <div className="flex-1">
            <GentleTitle className="mb-2">
              Community forum for emotionally-aware travel
            </GentleTitle>
            <p className="text-soft-foreground max-w-2xl">
              Ask questions, share routes, and swap nervous-system-friendly
              tips. This isn’t a generic travel board—it’s built for people who
              care about how travel feels as much as where it goes.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-3">
              <AgentAvatarAny agent="Troll" size="md" />
              <div className="text-right">
                <p className="text-xs text-soft-foreground">Moderation agent</p>
                <p className="text-sm font-medium">Troll is watching</p>
              </div>
            </div>
            <ResonanceIndicator
              resonanceLevel={resonanceLevel}
              label="Forum Resonance"
            />
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4">
          <CalmSection className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 flex items-center gap-3">
              <Input
                ref={searchInputRef}
                placeholder="Search topics by need, route, or feeling..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
              <Button variant="outline" onClick={handleVoiceSearch}>
                Voice search
              </Button>
            </div>
            <div className="flex items-center gap-4 text-xs text-soft-foreground">
              <span>{TOPIC_COUNT} curated topics</span>
              <span className="hidden md:inline">Voice commands enabled</span>
            </div>
          </CalmSection>

          <CalmSection className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-soft-foreground mb-1">
                  Quick filters
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_FILTERS.map((filter) => (
                    <Button
                      key={filter.id}
                      size="xs"
                      variant="ghost"
                      className="text-[11px] px-2 py-1 border border-transparent hover:border-soft-divider"
                      onClick={() => quickFilterTopics(filter)}
                    >
                      {filter.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CalmSection>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 items-start">
          {/* Main topics list */}
          <div>
            <Tabs
              value={activeTab}
              onValueChange={(val) =>
                setActiveTab(val as 'recent' | 'popular' | 'featured')
              }
            >
              <div className="flex items-center justify-between mb-3">
                <TabsList className="bg-soft-background">
                  <TabsTrigger value="recent">Recent</TabsTrigger>
                  <TabsTrigger value="popular">Popular</TabsTrigger>
                  <TabsTrigger value="featured">Featured</TabsTrigger>
                </TabsList>
                <Button size="sm" onClick={handleCreatePost}>
                  Start new topic
                </Button>
              </div>

              <TabsContent value="recent">
                {loading ? (
                  <p className="text-soft-foreground text-sm">
                    Loading topics with gentle pacing...
                  </p>
                ) : (
                  <div className="space-y-2">
                    {getFilteredTopics().map((topic) => (
                      <TopicCardAny
                        key={topic.id}
                        topic={topic}
                        formatTime={formatTime}
                        onSelect={() =>
                          router.push(`/Forum/topic/${topic.id}`)
                        }
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="popular">
                <div className="space-y-2">
                  {getFilteredTopics().map((topic) => (
                    <TopicCardAny
                      key={topic.id}
                      topic={topic}
                      formatTime={formatTime}
                      onSelect={() => router.push(`/Forum/topic/${topic.id}`)}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="featured">
                <div className="space-y-2">
                  {getFilteredTopics().map((topic) => (
                    <TopicCardAny
                      key={topic.id}
                      topic={topic}
                      formatTime={formatTime}
                      onSelect={() => router.push(`/Forum/topic/${topic.id}`)}
                    />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Categories */}
            <div className="mb-8">
              <h2 className="text-xl font-gentle mb-4">Forum Categories</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    className="border border-soft-divider rounded-xl p-4 text-center hover:bg-soft-background transition-colors"
                    onClick={() => router.push(`/forum/category/${category.id}`)}
                    aria-label={`Browse ${category.name} category`}
                  >
                    <div className="flex justify-center mb-3 text-gentle-focus">
                      {category.icon}
                    </div>
                    <h3 className="font-gentle mb-1">{category.name}</h3>
                    <p className="text-sm text-soft-foreground">
                      {category.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Moderation / Troll panel */}
            <EmotionalCard tone="informative" className="mb-6 p-4">
              <div className="flex items-start gap-3">
                <AgentAvatarAny agent="Troll" size="sm" />
                <div className="flex-1">
                  <h3 className="font-gentle text-sm mb-1">
                    Troll pattern scan
                  </h3>
                  <p className="text-xs text-soft-foreground mb-2">
                    Troll continuously scans for abuse, exploitation, and
                    repeated bad-faith patterns. You can also trigger a manual
                    scan if something feels off.
                  </p>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={handleTrollScan}
                    disabled={isScanning}
                  >
                    {isScanning ? 'Scanning...' : 'Scan current topics'}
                  </Button>
                  {trollAlerts?.length ? (
                    <ul className="mt-2 space-y-1 text-xs text-soft-foreground">
                      {trollAlerts.map((alert) => (
                        <li key={alert.id}>• {alert.message}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </EmotionalCard>

            {/* Voice tips */}
            <EmotionalCard tone="supportive" className="p-4">
              <h3 className="font-gentle text-sm mb-2">
                Voice-friendly forum navigation
              </h3>
              <ul className="text-xs text-soft-foreground space-y-1.5">
                <li>
                  Say <span className="font-mono">“open group trips”</span> to
                  jump to group trip discussions.
                </li>
                <li>
                  Say <span className="font-mono">“new forum post”</span> to
                  start writing a topic.
                </li>
                <li>
                  Say <span className="font-mono">“search forum”</span> and then
                  speak your query.
                </li>
              </ul>
            </EmotionalCard>

            {/* Grounding reminder */}
            <CalmSection className="text-xs text-soft-foreground">
              <p className="mb-1 font-medium">Grounding reminder</p>
              <p>
                Reading about tough travel experiences can echo with your own
                memories. Take breaks. Drink water. Look away from the screen.
              </p>
            </CalmSection>
          </div>
        </div>
      </div>

      <VoiceStatus />
    </div>
  );
};

export default ForumIndexPage;
