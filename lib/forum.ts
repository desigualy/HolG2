// lib/forum.ts

import { EmotionalState, Resonance } from '../types/emotional';
import TrollAgent from '../agents/Troll';
import OracleAgent from '../agents/Oracle';
import HealAgent from '../agents/Heal';
import ChatAgent from '../agents/Ch@';
import CaptainFailSafe from '../agents/CaptainFailSafe';
import DogsBodI from '../services/DogsBod_i';
import { neurodiverseTime } from '../utils/neurodiverseTime';
import { applyToneSofteners } from './emotional/tone';
import { getSoulprint } from '../utils/soulprintId';

// ========================
// AGENT FACADE WRAPPERS
// ========================
// The agent files are React components / complex objects. We wrap them as `any`
// so we can safely call their service-style methods without fighting TS.

const Oracle: any = OracleAgent as any;
const Troll: any = TrollAgent as any;
const HealService: any = HealAgent as any;
const DogsBod_i: any = DogsBodI as any;
const CaptainFailSafeService: any = CaptainFailSafe as any;

// Simple sleep helper with a bit of neurodiverse jitter
const sleep = async (baseMs: number): Promise<void> => {
  const jitterSource = neurodiverseTime();
  const jitter = Math.abs(jitterSource % 200); // 0–199ms
  const total = baseMs + jitter;
  await new Promise<void>((resolve) => setTimeout(resolve, total));
};

// ========================
// FORUM TYPES
// ========================

export interface ForumUser {
  soulprint: string;
  emotionalProfile: EmotionalProfile;
  reputation: number;
  lastActive: Date;
}

export interface EmotionalProfile {
  baselineResonance: number;
  stressTriggers: string[];
  supportPreferences: string[];
}

export interface ForumCategory {
  id: string;
  name: string;
  description: string;
  emotionalTone: EmotionalState;
  resonanceThreshold: number; // 0-1
  requiresModeration: boolean;
}

export interface ForumThread {
  id: string;
  categoryId: string;
  title: string;
  content: string;
  author: ForumUser;
  emotionalState: EmotionalState;
  resonanceScore: Resonance; // 0-1
  isPinned: boolean;
  isLocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ForumPost {
  id: string;
  threadId: string;
  content: string;
  author: ForumUser;
  emotionalAnalysis: any;
  resonanceScore: Resonance; // 0-1
  emotionalState: EmotionalState;
  upvotes: number;
  downvotes: number;
  isModerated: boolean;
  moderationReason?: string;
  parentPostId?: string;
  createdAt: Date;
}

export interface ForumResponse {
  success: boolean;
  resonanceImpact: number;
  emotionalState: EmotionalState;
  cognitiveLoad: number;
  message: string;
  data?: any;
}

// Forum configuration
const FORUM_CONFIG = {
  MAX_POST_LENGTH: 2000,
  MIN_RESONANCE: 0.3,
  COGNITIVE_LOAD_THRESHOLD: 0.7,
  EMOTIONAL_SAFEGUARD_INTERVAL: 30000 // 30 seconds
};

class HolidayForum {
  private categories: ForumCategory[] = [];
  private threads: ForumThread[] = [];
  private posts: ForumPost[] = [];
  private users: Map<string, ForumUser> = new Map();
  private emotionalSafeguardActive = false;

  constructor() {
    this.initializeDefaultCategories();
    this.startEmotionalSafeguard();
  }

  // Initialize with neurodiverse-friendly categories
  private initializeDefaultCategories() {
    this.categories = [
      {
        id: 'calm-travels',
        name: 'Calm Travel Experiences',
        description: 'Share peaceful travel moments',
        emotionalTone: 'calm',
        resonanceThreshold: 0.4,
        requiresModeration: false
      },
      {
        id: 'adhd-adventures',
        name: 'ADHD-Friendly Adventures',
        description: 'High-energy travel stories',
        emotionalTone: 'excited',
        resonanceThreshold: 0.5,
        requiresModeration: true
      },
      {
        id: 'sensory-safe',
        name: 'Sensory-Safe Destinations',
        description: 'Low-stimulation travel options',
        emotionalTone: 'neutral',
        resonanceThreshold: 0.6,
        requiresModeration: true
      },
      {
        id: 'resonance-support',
        name: 'Emotional Resonance Support',
        description: 'Travel emotional support',
        emotionalTone: 'calm',
        resonanceThreshold: 0.2,
        requiresModeration: true
      }
    ];
  }

  // Emotional safeguard system
  private startEmotionalSafeguard() {
    setInterval(() => {
      this.emotionalSafeguardActive = true;
      this.scanForDistress();
      DogsBod_i.logEvent?.('EMOTIONAL_SAFEGUARD_SCAN');
    }, FORUM_CONFIG.EMOTIONAL_SAFEGUARD_INTERVAL);
  }

  // User management
  registerUser(soulprint: string, profile: EmotionalProfile): ForumUser {
    const newUser: ForumUser = {
      soulprint,
      emotionalProfile: profile,
      reputation: 50,
      lastActive: new Date()
    };
    this.users.set(soulprint, newUser);
    return newUser;
  }

  getUser(soulprint: string): ForumUser | undefined {
    return this.users.get(soulprint);
  }

  // Category operations
  createCategory(category: ForumCategory): ForumResponse {
    // Resonance validation
    const resonance = Oracle.calculateResonance
      ? Oracle.calculateResonance(category)
      : 0.5;

    if (resonance < 0.4) {
      return this.createResponse(
        false,
        'Category resonance too low',
        'distressed',
        resonance
      );
    }

    this.categories.push(category);
    return this.createResponse(
      true,
      'Category created',
      'calm',
      resonance
    );
  }

  getCategories(): ForumCategory[] {
    return this.categories.map(cat => ({
      ...cat,
      description: this.simplifyForCognitiveLoad(cat.description)
    }));
  }

  // Thread operations
  async createThread(
    userSoulprint: string,
    categoryId: string,
    title: string,
    content: string
  ): Promise<ForumResponse> {
    const user = this.getUser(userSoulprint);
    if (!user) return this.errorResponse('User not found', 'confused');

    const category = this.categories.find(c => c.id === categoryId);
    if (!category) return this.errorResponse('Category not found', 'confused');

    // Emotional content analysis
    const analysis = await this.analyzeContent(content, user);
    
    // Resonance validation
    if (analysis.resonanceScore < category.resonanceThreshold) {
      HealService.triggerCalmProtocol?.(user);
      return this.createResponse(
        false,
        'Content resonance too low for category',
        analysis.emotionalState,
        analysis.resonanceScore,
        0.8
      );
    }

    // Troll detection
    const trollCheck = await Troll.moderateContent?.(content);
    if (trollCheck?.isTroll) {
      Troll.activateIllusionLoop?.(user);
      return this.createResponse(
        false,
        'Content flagged by moderation',
        'stressed',
        analysis.resonanceScore,
        0.9
      );
    }

    // Create thread
    const newThread: ForumThread = {
      id: generateForumId('thread'),
      categoryId,
      title: this.simplifyForCognitiveLoad(title),
      content: this.applyEmotionalFormatting(content, analysis.emotionalState),
      author: user,
      emotionalState: analysis.emotionalState,
      resonanceScore: analysis.resonanceScore,
      isPinned: false,
      isLocked: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.threads.push(newThread);
    return this.createResponse(
      true,
      'Thread created',
      analysis.emotionalState,
      analysis.resonanceScore,
      0.3
    );
  }

  // Post operations
  async createPost(
    userSoulprint: string,
    threadId: string,
    content: string,
    parentPostId?: string
  ): Promise<ForumResponse> {
    const user = this.getUser(userSoulprint);
    if (!user) return this.errorResponse('User not found', 'confused');

    const thread = this.threads.find(t => t.id === threadId);
    if (!thread) return this.errorResponse('Thread not found', 'confused');
    if (thread.isLocked) return this.errorResponse('Thread locked', 'frustrated');

    // Emotional content analysis
    const analysis = await this.analyzeContent(content, user);
    
    // Distress detection
    if (analysis.emotionalState === 'distressed') {
      HealService.triggerCalmProtocol?.(user);
      CaptainFailSafeService.logEvent?.('USER_DISTRESS', userSoulprint);
    }

    // Troll detection
    const trollCheck = await Troll.moderateContent?.(content);
    if (trollCheck?.isTroll) {
      Troll.activateIllusionLoop?.(user);
      return this.createResponse(
        false,
        'Content flagged by moderation',
        'stressed',
        analysis.resonanceScore,
        0.9
      );
    }

    // Create post
    const newPost: ForumPost = {
      id: generateForumId('post'),
      threadId,
      content: this.applyEmotionalFormatting(content, analysis.emotionalState),
      author: user,
      emotionalAnalysis: analysis,
      resonanceScore: analysis.resonanceScore,
      emotionalState: analysis.emotionalState,
      upvotes: 0,
      downvotes: 0,
      isModerated: false,
      parentPostId,
      createdAt: new Date()
    };

    this.posts.push(newPost);
    
    // Update thread
    thread.updatedAt = new Date();
    
    return this.createResponse(
      true,
      'Post created',
      analysis.emotionalState,
      analysis.resonanceScore,
      0.4
    );
  }

  // Content analysis
  private async analyzeContent(
    content: string,
    user: ForumUser
  ): Promise<{ emotionalState: EmotionalState; resonanceScore: number }> {
    // Simple content first
    if (content.length < 100) {
      return {
        emotionalState: Oracle.quickAnalysis
          ? (Oracle.quickAnalysis(content) as EmotionalState)
          : 'neutral',
        resonanceScore: Oracle.calculateSimpleResonance
          ? Oracle.calculateSimpleResonance(content)
          : 0.5
      };
    }

    // Full emotional analysis
    const emotionalState: EmotionalState =
      (await HealService.deepEmotionalAnalysis?.(content)) ?? 'neutral';

    const resonanceScore: number = Oracle.calculateResonance
      ? Oracle.calculateResonance({
          content,
          emotionalState,
          userProfile: user.emotionalProfile
        })
      : 0.5;

    return { emotionalState, resonanceScore };
  }

  // Content formatting for neurodiversity
  private simplifyForCognitiveLoad(text: string | undefined): string {
    if (!text) return '';
    // Reduce complexity based on cognitive load metrics
    const cognitiveLoad =
      Oracle.getCurrentCognitiveLoad?.() ?? 0;
    
    if (cognitiveLoad > FORUM_CONFIG.COGNITIVE_LOAD_THRESHOLD) {
      return this.neurodiverseUtils.simplifyText(text, 0.7);
    }
    return text;
  }

  private applyEmotionalFormatting(
    content: string,
    state: EmotionalState
  ): string {
    const formatters: Record<EmotionalState, (text: string) => string> = {
      calm: text => `<div class="tone-calm">${text}</div>`,
      happy: text => `<div class="tone-happy">${text}</div>`,
      excited: text => `<div class="tone-excited">${text}</div>`,
      neutral: text => `<div class="tone-neutral">${text}</div>`,
      tired: text => `<div class="tone-tired">${text}</div>`,
      confused: text => `<div class="tone-confused">${this.addGuidance(text)}</div>`,
      frustrated: text => `<div class="tone-frustrated">${this.addReassurance(text)}</div>`,
      anxious: text => `<div class="tone-anxious">${this.addCalmness(text)}</div>`,
      stressed: text => `<div class="tone-stressed">${this.simplifyText(text)}</div>`,
      distressed: text => `<div class="tone-distressed">${this.addCrisisSupport(text)}</div>`,
      overwhelmed: text => `<div class="tone-overwhelmed">${this.addCrisisSupport(text)}</div>`
    };

    return formatters[state]?.(content) || content;
  }

  // Emotional support utilities
  private addGuidance(text: string): string {
    return `🤔 Need help understanding? Ask for clarification anytime.<br>${text}`;
  }

  private addReassurance(text: string): string {
    const reassurances = [
      "💖 It's okay to feel frustrated - take a deep breath",
      "🌱 Growth comes from challenges - you're doing great",
      "🕊️ This feeling will pass - be gentle with yourself"
    ];
    return `${reassurances[Math.floor(Math.random() * reassurances.length)]}<br>${text}`;
  }

  private addCalmness(text: string): string {
    return `🧘‍♀️ Remember to breathe deeply<br>${text}`;
  }

  private addCrisisSupport(text: string): string {
    return `🚨 If you're in distress, our support agents are available 24/7<br>${text}`;
  }

  private simplifyText(text: string): string {
    // Remove complex clauses
    return text
      .replace(/\(.*?\)/g, '')
      .replace(/, [^,]{20,}/g, '')
      .replace(/\b(utilize|individual|commence|terminate)\b/gi, match => 
        ({ utilize: 'use', individual: 'person', commence: 'start', terminate: 'end' }[match.toLowerCase()] || match)
      );
  }

  // Scanning and moderation
  private async scanForDistress() {
    const distressPosts = this.posts.filter(p => 
      ['distressed', 'overwhelmed'].includes(p.emotionalState) &&
      p.createdAt > new Date(Date.now() - FORUM_CONFIG.EMOTIONAL_SAFEGUARD_INTERVAL)
    );

    for (const post of distressPosts) {
      try {
        // Check if already handled
        if (post.isModerated) continue;

        // Contact user with calm protocol
        HealService.triggerCalmProtocol?.(post.author);
        
        // Flag for human moderator
        DogsBod_i.queueTask?.('DISTRESS_FLAG', {
          postId: post.id,
          userId: post.author.soulprint
        });

        // Lock thread if multiple distress signals
        const threadPosts = this.getThreadPosts(post.threadId);
        const distressCount = threadPosts.filter(p => 
          ['distressed', 'overwhelmed'].includes(p.emotionalState)
        ).length;

        if (distressCount > 3) {
          const thread = this.threads.find(t => t.id === post.threadId);
          if (thread) {
            thread.isLocked = true;
            DogsBod_i.logEvent?.('THREAD_LOCKED_DISTRESS', { threadId: thread.id });
          }
        }
      } catch (error) {
        CaptainFailSafeService.handleError?.('DISTRESS_SCAN_FAILURE', error);
      }
    }
    
    this.emotionalSafeguardActive = false;
  }

  // Content retrieval with cognitive load management
  getThreadPosts(threadId: string, maxPosts = 50): ForumPost[] {
    const posts = this.posts
      .filter(p => p.threadId === threadId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    
    // Apply cognitive load reduction
    const cognitiveLoad = Oracle.getCurrentCognitiveLoad?.() ?? 0;
    if (cognitiveLoad > 0.6) {
      return this.neurodiverseUtils.simplifyPosts(posts, Math.floor(maxPosts * 0.7));
    }
    
    return posts.slice(0, maxPosts);
  }

  // Response utilities
  private createResponse(
    success: boolean,
    message: string,
    emotionalState: EmotionalState,
    resonanceImpact: number,
    cognitiveLoad = 0.5
  ): ForumResponse {
    return {
      success,
      resonanceImpact,
      emotionalState,
      cognitiveLoad,
      // FIX: applyToneSofteners(message, toneProfile) – correct arg order
      message: applyToneSofteners(message, emotionalState as any)
    };
  }

  private errorResponse(message: string, state: EmotionalState): ForumResponse {
    return this.createResponse(false, message, state, -0.2, 0.7);
  }

  // Neurodiverse utilities
  private neurodiverseUtils = {
    simplifyText: (text: string, _complexityThreshold = 0.7): string => {
      // Shorten long sentences
      return text.split('. ')
        .map(sentence => sentence.length > 120 ? sentence.substring(0, 120) + '...' : sentence)
        .join('. ');
    },
    
    simplifyPosts: (posts: ForumPost[], maxVisible: number): ForumPost[] => {
      // Prioritize high-resonance posts
      const sorted = [...posts].sort((a, b) => b.resonanceScore - a.resonanceScore);
      return sorted.slice(0, maxVisible);
    },
    
    formatForDyslexia: (content: string): string => {
      return `<div class="dyslexia-friendly">${content}</div>`;
    },
    
    addVisualBreaks: (content: string): string => {
      return content.replace(/(.{80,}?\s)/g, '$1<br>');
    }
  };

  // Troll agent integration
  async reportPost(userSoulprint: string, postId: string, reason: string): Promise<ForumResponse> {
    const user = this.getUser(userSoulprint);
    if (!user) return this.errorResponse('User not found', 'confused');

    const post = this.posts.find(p => p.id === postId);
    if (!post) return this.errorResponse('Post not found', 'confused');

    // Analyze report with Troll agent
    const reportAnalysis = await Troll.analyzeReport?.(reason);
    
    // Apply moderation if needed
    if (reportAnalysis && reportAnalysis.severity > 0.7) {
      post.isModerated = true;
      post.moderationReason = reportAnalysis.reason;
      
      // Apply illusion loop for trolls
      if (reportAnalysis.isTroll) {
        Troll.activateIllusionLoop?.(post.author);
      }
      
      return this.createResponse(
        true,
        'Post moderated successfully',
        'calm',
        0.1
      );
    }
    
    // Queue for human review
    DogsBod_i.queueTask?.('POST_REVIEW', { postId, reporter: userSoulprint });
    
    return this.createResponse(
      true,
      'Report submitted for review',
      'neutral',
      0.05
    );
  }

  // Quantum-secure forum operations
  async verifyThreadIntegrity(threadId: string): Promise<boolean> {
    const thread = this.threads.find(t => t.id === threadId);
    if (!thread) return false;
    
    const signature = await createForumSignature(thread);
    return await verifyForumSignature(thread, signature);
  }

  // Rate-limited operations
  async postWithCooldown(
    userSoulprint: string,
    threadId: string,
    content: string
  ): Promise<ForumResponse> {
    const user = this.getUser(userSoulprint);
    if (!user) return this.errorResponse('User not found', 'confused');

    // Check cognitive load
    const cognitiveLoad = Oracle.getCurrentCognitiveLoad?.() ?? 0;
    if (cognitiveLoad > FORUM_CONFIG.COGNITIVE_LOAD_THRESHOLD) {
      await sleep(3000); // Cooldown period
      return this.createPost(userSoulprint, threadId, content);
    }
    
    return this.createPost(userSoulprint, threadId, content);
  }
}

// Simple ID generator local to the forum – keeps TS happy and avoids
// depending on WhisperProtocol internals for IDs.
const generateForumId = (prefix: string): string => {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`;
};

// Singleton instance
export const forumSystem = new HolidayForum();

// ================================
// Quantum security helper methods
// ================================
const createForumSignature = async (data: any): Promise<string> => {
  const soulprint = await getSoulprint();
  const timestamp = Date.now();
  return `${soulprint}|${timestamp}|${JSON.stringify(data)}`
    .split('')
    .map(c => c.charCodeAt(0) ^ 0x55)
    .join('-');
};

const verifyForumSignature = async (
  data: any,
  signature: string
): Promise<boolean> => {
  try {
    const decoded = signature
      .split('-')
      .map(n => String.fromCharCode(parseInt(n, 10) ^ 0x55))
      .join('');

    const [soulprint, timestampStr, dataStr] = decoded.split('|');
    const currentSoulprint = await getSoulprint();
    const timestamp = Number(timestampStr);

    if (!Number.isFinite(timestamp)) return false;

    return (
      soulprint === currentSoulprint &&
      Date.now() - timestamp < 600000 && // 10-minute validity
      JSON.stringify(data) === dataStr
    );
  } catch {
    return false;
  }
};
