// lib/forum/services/ForumService.ts

import type { ForumCategory } from '../entities/ForumCategory';
import type { ForumThread } from '../entities/ForumThread';
import type { ForumPost } from '../entities/ForumPost';
import type { CreateCategoryDto } from '../dtos/CreateCategory.dto';
import type { CreateThreadDto } from '../dtos/CreateThread.dto';
import type { CreatePostDto } from '../dtos/CreatePost.dto';
import type { EmotionAnalysisService } from './EmotionAnalysisService';
import type { ModerationService } from './ModerationService';
import type { User } from '../../auth/User';

import { neurodiverseTime } from '../../../utils/neurodiverseTime';
import { neurodiverseUtils } from '../utils/neurodiverseUtils';

// Repositories are runtime-injected from wherever this service is used.
export interface ForumCategoryRepository {
  find(options?: any): Promise<ForumCategory[]>;
  findOne(options: any): Promise<ForumCategory | null>;
  create(data: Partial<ForumCategory>): ForumCategory;
  save(category: ForumCategory): Promise<ForumCategory>;
}

export interface ForumThreadRepository {
  find(options?: any): Promise<ForumThread[]>;
  findOne(options: any): Promise<ForumThread | null>;
  create(data: Partial<ForumThread>): ForumThread;
  save(thread: ForumThread): Promise<ForumThread>;
  createQueryBuilder(alias: string): any;
}

export interface ForumPostRepository {
  find(options?: any): Promise<ForumPost[]>;
  findOne(options: any): Promise<ForumPost | null>;
  create(data: Partial<ForumPost>): ForumPost;
  save(post: ForumPost): Promise<ForumPost>;
}

export interface ForumServiceDependencies {
  categoryRepository: ForumCategoryRepository;
  threadRepository: ForumThreadRepository;
  postRepository: ForumPostRepository;
  emotionAnalysisService: EmotionAnalysisService;
  moderationService: ModerationService;
}

export class ForumService {
  private readonly categoryRepository: ForumCategoryRepository;
  private readonly threadRepository: ForumThreadRepository;
  private readonly postRepository: ForumPostRepository;
  private readonly emotionAnalysisService: EmotionAnalysisService;
  private readonly moderationService: ModerationService;

  constructor(deps: ForumServiceDependencies) {
    this.categoryRepository = deps.categoryRepository;
    this.threadRepository = deps.threadRepository;
    this.postRepository = deps.postRepository;
    this.emotionAnalysisService = deps.emotionAnalysisService;
    this.moderationService = deps.moderationService;
  }

  async listCategories(): Promise<ForumCategory[]> {
    const categories = await this.categoryRepository.find({
      where: { parentCategory: null },
      order: { sortOrder: 'ASC', name: 'ASC' },
      relations: ['subcategories'],
    });

    return categories.map((category) => {
      const mutableCategory: any = category;

      if (mutableCategory.createdAt instanceof Date) {
        mutableCategory.createdAtHuman = neurodiverseTime(
          mutableCategory.createdAt,
        );
      }

      if (Array.isArray(mutableCategory.subcategories)) {
        mutableCategory.subcategories = mutableCategory.subcategories.map(
          (sub: any) => {
            if (sub.createdAt instanceof Date) {
              sub.createdAtHuman = neurodiverseTime(sub.createdAt);
            }
            return sub;
          },
        );
      }

      return mutableCategory as ForumCategory;
    });
  }

  async createCategory(
    dto: CreateCategoryDto,
    user: User,
  ): Promise<ForumCategory> {
    const parentCategory =
      dto.parentCategoryId != null
        ? await this.categoryRepository.findOne({
            where: { id: dto.parentCategoryId },
          })
        : null;

    const category = this.categoryRepository.create({
      name: dto.name,
      description: dto.description,
      createdBy: user,
      sortOrder: dto.sortOrder ?? 0,
      ...(parentCategory ? { parentCategory } : {}),
    } as any);

    const saved = await this.categoryRepository.save(category);
    const mutable: any = saved;

    if (mutable.createdAt instanceof Date) {
      mutable.createdAtHuman = neurodiverseTime(mutable.createdAt);
    }

    return mutable as ForumCategory;
  }

  async findCategoryBySlugOrId(
    slugOrId: string | number,
  ): Promise<ForumCategory | null> {
    const where =
      typeof slugOrId === 'number'
        ? { id: slugOrId }
        : { slug: slugOrId.toString() };

    const category = await this.categoryRepository.findOne({
      where,
      relations: ['subcategories'],
    });

    if (!category) {
      return null;
    }

    const mutable: any = category;

    if (mutable.createdAt instanceof Date) {
      mutable.createdAtHuman = neurodiverseTime(mutable.createdAt);
    }

    if (Array.isArray(mutable.subcategories)) {
      mutable.subcategories = mutable.subcategories.map((sub: any) => {
        if (sub.createdAt instanceof Date) {
          sub.createdAtHuman = neurodiverseTime(sub.createdAt);
        }
        return sub;
      });
    }

    return mutable as ForumCategory;
  }

  async createThread(
    dto: CreateThreadDto,
    user: User,
  ): Promise<ForumThread> {
    const category = await this.categoryRepository.findOne({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new Error('Category not found');
    }

    // Force content into a clean string so TS stops being cute
    const threadContent: string =
      typeof (dto as any).content === 'string'
        ? (dto as any).content
        : String((dto as any).content ?? '');

    const moderationResult = await (this.moderationService as any).checkContent(
      dto.title,
      threadContent,
    );

    if (!moderationResult.allowed) {
      throw new Error('Thread content rejected by moderation');
    }

    const emotionAnalysis = await this.emotionAnalysisService.analyzeText(
      threadContent,
    );

    const thread = this.threadRepository.create({
      categoryId: Number(dto.categoryId),
      title: dto.title,
      content: threadContent,
      authorId: (user as any).id,
      createdAt: new Date(),
      updatedAt: new Date(),
      emotionalRating: this.mapEmotionScoreToRating(emotionAnalysis),
      emotionSummary: (emotionAnalysis as any)?.summary,
    } as any);

    const saved = await this.threadRepository.save(thread);
    return this.decorateThread(saved);
  }

  async addPostToThread(
    threadId: number,
    dto: CreatePostDto,
    user: User,
  ): Promise<ForumPost> {
    const thread = await this.threadRepository.findOne({
      where: { id: threadId },
    });

    if (!thread) {
      throw new Error('Thread not found');
    }

    // Same trick here: explicitly coerce DTO content to a string
    const postContent: string =
      typeof (dto as any).content === 'string'
        ? (dto as any).content
        : String((dto as any).content ?? '');

    const moderationResult = await (this.moderationService as any).checkContent(
      postContent,
    );

    if (!moderationResult.allowed) {
      throw new Error('Post content rejected by moderation');
    }

    const emotionAnalysis = await this.emotionAnalysisService.analyzeText(
      postContent,
    );

    const post = this.postRepository.create({
      threadId: (thread as any).id ?? threadId,
      author: user,
      content: postContent,
      createdAt: new Date(),
      emotionalRating: this.mapEmotionScoreToRating(emotionAnalysis),
      emotionSummary: (emotionAnalysis as any)?.summary,
    } as any);

    const saved = await this.postRepository.save(post);
    return this.decoratePost(saved);
  }

  async listThreadsForCategory(
    categoryId: number,
    options?: {
      sortBy?: 'recent' | 'top' | 'emotional';
      limit?: number;
      offset?: number;
    },
  ): Promise<ForumThread[]> {
    const qb = this.threadRepository.createQueryBuilder('thread');

    qb.where('thread.categoryId = :categoryId', { categoryId });

    if (options?.sortBy === 'top') {
      qb.orderBy('thread.emotionalRating', 'DESC');
    } else if (options?.sortBy === 'emotional') {
      qb.orderBy('thread.emotionalRating', 'DESC');
      qb.addOrderBy('thread.createdAt', 'DESC');
    } else {
      qb.orderBy('thread.createdAt', 'DESC');
    }

    if (typeof options?.limit === 'number') {
      qb.take(options.limit);
    }

    if (typeof options?.offset === 'number') {
      qb.skip(options.offset);
    }

    const threads: ForumThread[] = await qb.getMany();
    return threads.map((thread) => this.decorateThread(thread));
  }

  async getThreadById(id: number): Promise<ForumThread | null> {
    const thread = await this.threadRepository.findOne({
      where: { id },
      relations: ['posts', 'author', 'category'],
    });

    if (!thread) {
      return null;
    }

    const decorated = this.decorateThread(thread);
    const mutable: any = decorated;

    if (Array.isArray(mutable.posts)) {
      mutable.posts = mutable.posts.map((post: ForumPost) =>
        this.decoratePost(post),
      );
    }

    return mutable as ForumThread;
  }

  private mapEmotionScoreToRating(analysis: any): number {
    if (!analysis) return 0.5;

    const components: number[] = [];

    if (typeof analysis.sentimentScore === 'number') {
      components.push((analysis.sentimentScore + 1) / 2);
    }

    if (typeof analysis.safetyScore === 'number') {
      components.push(analysis.safetyScore);
    }

    if (typeof analysis.coherence === 'number') {
      components.push(analysis.coherence);
    }

    if (!components.length) {
      return 0.5;
    }

    const sum = components.reduce((acc, val) => acc + val, 0);
    const score = sum / components.length;

    if (!Number.isFinite(score)) {
      return 0.5;
    }

    return Math.max(0, Math.min(1, score));
  }

  private decorateThread(thread: ForumThread): ForumThread {
    const mutable: any = { ...thread };

    if (mutable.createdAt instanceof Date) {
      mutable.createdAtHuman = neurodiverseTime(mutable.createdAt);
    }

    if (mutable.updatedAt instanceof Date) {
      mutable.updatedAtHuman = neurodiverseTime(mutable.updatedAt);
    }

    if (typeof mutable.title === 'string') {
      mutable.titlePreview = neurodiverseUtils.truncateForPreview(
        mutable.title,
        80,
      );
    }

    if (typeof mutable.content === 'string') {
      mutable.contentPreview = neurodiverseUtils.truncateForPreview(
        mutable.content,
      );
    }

    if (Array.isArray(mutable.posts)) {
      mutable.postCount = mutable.posts.length;
    }

    if (typeof mutable.emotionalRating === 'number') {
      mutable.emotionalBand = (neurodiverseUtils as any).classifyEmotionalBand
        ? (neurodiverseUtils as any).classifyEmotionalBand(
            mutable.emotionalRating,
          )
        : mutable.emotionalRating;
    }

    return mutable as ForumThread;
  }

  private decoratePost(post: ForumPost): ForumPost {
    const mutable: any = { ...post };

    if (mutable.createdAt instanceof Date) {
      mutable.createdAtHuman = neurodiverseTime(mutable.createdAt);
    }

    if (typeof mutable.content === 'string') {
      mutable.contentPreview = neurodiverseUtils.truncateForPreview(
        mutable.content,
      );
    }

    if (typeof mutable.emotionalRating === 'number') {
      mutable.emotionalBand = (neurodiverseUtils as any).classifyEmotionalBand
        ? (neurodiverseUtils as any).classifyEmotionalBand(
            mutable.emotionalRating,
          )
        : mutable.emotionalRating;
    }

    return mutable as ForumPost;
  }

  async searchThreads(query: string, limit = 50): Promise<ForumThread[]> {
    const normalised = query.trim();
    if (!normalised) {
      return [];
    }

    const qb = this.threadRepository.createQueryBuilder('thread');

    qb.where('LOWER(thread.title) LIKE :q', {
      q: `%${normalised.toLowerCase()}%`,
    })
      .orWhere('LOWER(thread.content) LIKE :q', {
        q: `%${normalised.toLowerCase()}%`,
      })
      .orderBy('thread.createdAt', 'DESC')
      .take(limit);

    const threads: ForumThread[] = await qb.getMany();
    return threads.map((thread) => {
      const mutableThread: any = thread;
      if (typeof mutableThread.content === 'string') {
        mutableThread.content = neurodiverseUtils.truncateForPreview(
          mutableThread.content,
        );
      }
      return mutableThread as ForumThread;
    });
  }
}
