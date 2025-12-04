// app/Forum/topic/[topicId]/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import CalmSection from '@/components/ui/CalmSection';
import VoiceStatus from '@/components/voice/VoiceStatus';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

type ForumReply = {
  id: string;
  author: string;
  content: string;
  createdAt: string;
};

type ForumTopic = {
  id: string;
  title: string;
  content: string;
  category: string;
  author: string;
  createdAt: string;
  tags: string[];
  replies: ForumReply[];
};

const COGNITIVE_LOAD_LIMIT = 100;

function loadTopics(): ForumTopic[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('forum-topics-v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function saveTopics(topics: ForumTopic[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('forum-topics-v1', JSON.stringify(topics));
  } catch {
    // ignore
  }
}

export default function ForumTopicPage() {
  const params = useParams<{ topicId: string }>();
  const router = useRouter();
  const { resonanceLevel } = useEmotionalResonance() as any;
  const voice = useVoiceProcessing();
  const { currentLoad } = useCognitiveLoad();

  const [topic, setTopic] = useState<ForumTopic | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const replyRef = useRef<HTMLTextAreaElement | null>(null);

  const isListening = voice?.isListening ?? voice?.isVoiceActive ?? false;

  useEffect(() => {
    const topics = loadTopics();
    const found = topics.find((t) => t.id === params.topicId);
    setTopic(found ?? null);
  }, [params.topicId]);

  const whisper = (...args: any[]) => {
    try {
      const anyWhisper: any = (voice as any)?.whisper ?? (voice as any)?.emit;
      if (typeof anyWhisper === 'function') {
        anyWhisper(...args);
      }
    } catch {
      // ignore
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !replyContent.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const topics = loadTopics();
      const idx = topics.findIndex((t) => t.id === topic.id);
      if (idx === -1) {
        setIsSubmitting(false);
        return;
      }

      const now = new Date().toISOString();
      const newReply: ForumReply = {
        id: `r-${Date.now()}`,
        author: 'You',
        content: replyContent.trim(),
        createdAt: now,
      };

      const updatedTopic: ForumTopic = {
        ...topics[idx],
        replies: [...topics[idx].replies, newReply],
      };

      const updatedTopics = [...topics];
      updatedTopics[idx] = updatedTopic;
      saveTopics(updatedTopics);
      setTopic(updatedTopic);
      setReplyContent('');
      setIsSubmitting(false);
    } catch {
      setIsSubmitting(false);
      whisper('reply_failed', 'gentle');
    }
  };

  const handleVoiceCommand = (command: string) => {
    const cmd = command.toLowerCase();

    if (cmd.startsWith('reply ')) {
      const text = cmd.replace('reply ', '').trim();
      setReplyContent(text);
      if (replyRef.current) {
        replyRef.current.value = text;
      }
      return;
    }

    if (cmd.includes('back to forum')) {
      router.push('/Forum');
    }
  };

  if (currentLoad > COGNITIVE_LOAD_LIMIT) {
    return (
      <CalmSection title="One conversation at a time">
        <EmotionalCard
          tone="soothing"
          title="Take a breather"
          message="You don’t have to hold every story at once. Step back and return when your mind is quieter."
        />
      </CalmSection>
    );
  }

  if (!topic) {
    return (
      <CalmSection title="Topic not found">
        <EmotionalCard
          tone="neutral"
          title="This conversation has moved"
          message="We couldn’t find that topic. It may have been cleared from your device or never created here."
        />
        <Button className="mt-3" size="sm" onClick={() => router.push('/Forum')}>
          Back to forum
        </Button>
      </CalmSection>
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <GentleTitle title={topic.title} />
          <p className="text-xs text-zinc-400">
            {topic.category} · started by {topic.author} on{' '}
            {new Date(topic.createdAt).toLocaleDateString()}
          </p>
          {topic.tags.length > 0 && (
            <p className="mt-1 text-[11px] text-zinc-500">
              {topic.tags.map((t) => `#${t}`).join(' ')}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <ResonanceIndicator level={resonanceLevel ?? 0} />
          <VoiceStatus
            isListening={isListening}
            onCommand={handleVoiceCommand}
          />
        </div>
      </header>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-100">
        <p className="whitespace-pre-wrap">{topic.content}</p>
      </div>

      <section className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 text-xs">
        <h2 className="mb-1 text-sm font-semibold text-zinc-50">
          Replies ({topic.replies.length})
        </h2>

        {topic.replies.length === 0 ? (
          <p className="text-[11px] text-zinc-500">
            No replies yet. You can gently start the conversation.
          </p>
        ) : (
          <div className="space-y-2">
            {topic.replies.map((reply) => (
              <div
                key={reply.id}
                className="rounded-lg bg-zinc-900/80 p-2 text-xs"
              >
                <p className="text-[11px] text-zinc-400">
                  {reply.author} ·{' '}
                  {new Date(reply.createdAt).toLocaleString(undefined, {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
                <p className="mt-1 text-zinc-100 whitespace-pre-wrap">
                  {reply.content}
                </p>
              </div>
            ))}
          </div>
        )}

        <form className="mt-3 space-y-2" onSubmit={handleReplySubmit}>
          <Textarea
            ref={replyRef}
            value={replyContent}
            onChange={(e) => setReplyContent(e.currentTarget.value)}
            rows={4}
            className="text-xs"
            placeholder="Reply with kindness. Remember there is a real person on the other side."
          />
          <div className="flex justify-between items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => router.push('/Forum')}
            >
              Back
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Post reply'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
