// lib/forum/services/ModerationService.ts

import Troll from '../../../agents/Troll';
import Oracle from '../../../agents/Oracle';
import CaptainFailSafe from '../../../agents/CaptainFailSafe';
import DogsBod_i from '../../../services/DogsBod_i';
import { neurodiverseTime } from '../../../utils/neurodiverseTime';
import type { ForumPost } from '../entities/ForumPost';
import type { ReportPostDto } from '../dtos/ReportPost.dto';
import type { User } from '../../auth/User';

// Agent shims to avoid tight coupling to their typings
const TrollAny: any = Troll;
const OracleAny: any = Oracle;
const CaptainFailSafeAny: any = CaptainFailSafe;
const DogsBod_i_any: any = DogsBod_i;

type ModeratablePost = ForumPost & {
  content?: string;
  isModerated?: boolean;
  moderationReason?: string;
  authorId?: string;
  threadId?: string;
};

// Simple sleep helper
const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export class ModerationService {
  private readonly MODERATION_QUEUE: ModeratablePost[] = [];
  private isProcessing = false;

  async moderateContent(content: string): Promise<ModerationResult> {
    // Quick check with Troll agent
    const trollCheck =
      TrollAny?.quickScan?.(content) ?? { isTroll: false, needsReview: false };

    if (trollCheck.isTroll) {
      return {
        requiresModeration: true,
        reason: trollCheck.reason ?? 'Troll-like behaviour detected',
      };
    }

    // Deep analysis for borderline content
    if (trollCheck.needsReview) {
      const deepAnalysis =
        (await TrollAny?.deepAnalysis?.(content)) ?? {
          requiresModeration: false,
          reason: 'no-op',
        };

      return {
        requiresModeration: !!deepAnalysis.requiresModeration,
        reason: deepAnalysis.reason,
      };
    }

    return { requiresModeration: false };
  }

  async flagForReview(post: ModeratablePost): Promise<void> {
    this.MODERATION_QUEUE.push(post);
    if (!this.isProcessing) {
      void this.processModerationQueue();
    }
  }

  private async processModerationQueue(): Promise<void> {
    this.isProcessing = true;

    while (this.MODERATION_QUEUE.length > 0) {
      const post = this.MODERATION_QUEUE.shift();
      if (!post) continue;

      const richPost = post as ModeratablePost;

      try {
        // Neurodiverse-friendly rate limiting with a bit of jitter
        const baseDelay = 500;
        const jitterSource = neurodiverseTime();
        const jitter = Math.abs(jitterSource % 200); // 0–199ms
        await sleep(baseDelay + jitter);

        const content = richPost.content ?? '';
        const analysis =
          (await TrollAny?.deepAnalysis?.(content)) ?? {
            requiresModeration: false,
          };

        if (analysis.requiresModeration) {
          await this.applyModeration(
            richPost,
            analysis.reason ?? 'Content requires moderation'
          );
        }
      } catch (error) {
        DogsBod_i_any?.logError?.('MODERATION_FAILED', {
          error,
          postId: (post as any)?.id,
        });
        CaptainFailSafeAny?.handleModerationFailure?.(post);
      }
    }

    this.isProcessing = false;
  }

  private async applyModeration(
    post: ModeratablePost,
    reason: string
  ): Promise<void> {
    post.isModerated = true;
    post.moderationReason = reason;

    const authorId = post.authorId;

    // Notify user via Troll if we know who they are
    if (authorId) {
      TrollAny?.notifyUserOfModeration?.(authorId, reason);

      const reasonLower = reason.toLowerCase();
      if (
        reasonLower.includes('troll') ||
        reasonLower.includes('harassment')
      ) {
        TrollAny?.activateIllusionLoop?.(authorId);
      }
    }

    // Persistence hook: wire this to your backend/forum API if needed
    try {
      // Example hook – left as a no-op for now to avoid phantom APIs:
      // await fetch('/api/forum/moderation/mark', { ... })
    } catch (error) {
      DogsBod_i_any?.logError?.('MODERATION_PERSIST_FAILED', {
        error,
        postId: (post as any)?.id,
      });
    }
  }

  async handleUserReport(user: User, dto: ReportPostDto): Promise<void> {
    if (!dto.postId) {
      throw new Error('Post ID is required for moderation report');
    }

    let post: ModeratablePost | null = null;

    // Try to load the post via backend API
    try {
      const res = await fetch(`/api/forum/posts/${dto.postId}`);
      if (res.ok) {
        post = (await res.json()) as ModeratablePost;
      }
    } catch (error) {
      DogsBod_i_any?.logError?.('MODERATION_REPORT_FETCH_FAILED', {
        error,
        postId: dto.postId,
        userId: (user as any)?.id,
      });
    }

    if (!post) {
      DogsBod_i_any?.logError?.('MODERATION_POST_NOT_FOUND', {
        postId: dto.postId,
        userId: (user as any)?.id,
      });
      return;
    }

    const reportAnalysis =
      (await TrollAny?.analyzeReport?.(dto.reason)) ?? { severity: 0.5 };

    const priority = reportAnalysis.severity > 0.7 ? 'high' : 'normal';
    if (priority === 'high') {
      this.MODERATION_QUEUE.unshift(post);
    } else {
      this.MODERATION_QUEUE.push(post);
    }

    if (!this.isProcessing) {
      void this.processModerationQueue();
    }
  }

  async autoModerateThread(threadId: string): Promise<void> {
    let posts: ModeratablePost[] = [];

    // Fetch all posts in a thread from backend
    try {
      const res = await fetch(`/api/forum/threads/${threadId}/posts`);
      if (res.ok) {
        posts = (await res.json()) as ModeratablePost[];
      }
    } catch (error) {
      DogsBod_i_any?.logError?.('AUTO_MODERATE_THREAD_FETCH_FAILED', {
        error,
        threadId,
      });
      return;
    }

    for (const post of posts) {
      const richPost = post as ModeratablePost;
      const content = richPost.content ?? '';

      const result = await this.moderateContent(content);
      if (result.requiresModeration && !richPost.isModerated) {
        await this.applyModeration(
          richPost,
          result.reason ?? 'Auto moderation'
        );
      }
    }

    // Check thread resonance and potentially lock it
    try {
      const res = await fetch(`/api/forum/threads/${threadId}`);
      if (!res.ok) return;

      const thread: any = await res.json();
      const score = thread?.resonanceScore;

      if (typeof score === 'number' && score < 0.3) {
        OracleAny?.activateCMatrixOverlay?.();
        TrollAny?.lockThread?.(thread);
      }
    } catch (error) {
      DogsBod_i_any?.logError?.('AUTO_MODERATE_THREAD_RES_ERROR', {
        error,
        threadId,
      });
    }
  }
}

interface ModerationResult {
  requiresModeration: boolean;
  reason?: string;
}
