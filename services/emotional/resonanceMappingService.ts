// services/emotional/resonanceMappingService.ts
import * as emotionalStateModule from './emotionalStateService';
import { OracleIntegration } from '@/lib/emotional/oracleIntegration';
import { applyNeurodiverseAdjustments } from '@/utils/neurodiverseAdjustments';

// --- Local structural types (decoupled from '@/types/*') ---

export type ResonanceLevel = 'calm' | 'engaged' | 'stressed' | 'overwhelmed';

export type UIDensity = 'minimal' | 'balanced' | 'focused';

export type AnimationIntensity = 'none' | 'gentle' | 'moderate';

export type ContentComplexity = 'minimal' | 'simplified' | 'normal' | 'detailed';

export type ColorContrast = 'medium' | 'medium-high' | 'high' | 'very-high';

export type AgentBehavior = 'standard' | 'engaged' | 'calming' | 'protective';

export type VoicePacing = 'moderate' | 'slower' | 'slowest';

export type ResonanceMapping = {
  uiDensity: UIDensity;
  animationIntensity: AnimationIntensity;
  colorContrast: ColorContrast;
  contentComplexity: ContentComplexity;
  toneProfile: string;
  cognitiveLoadReduction: number; // 0–1
  agentBehavior: AgentBehavior;
  voicePacing: VoicePacing;
};

export type EmotionalState = {
  resonanceLevel: ResonanceLevel;
  cognitiveLoad: number; // 0–1
  toneProfile: string;
};

// Simple in-module cache instead of external ResonanceCache class
type ResonanceCache = Map<string, ResonanceMapping>;

export class ResonanceMappingService {
  private static instance: ResonanceMappingService;

  private oracleIntegration: OracleIntegration;
  private resonanceCache: ResonanceCache;
  private currentMapping: ResonanceMapping;
  private isInitialized = false;

  private constructor() {
    this.oracleIntegration = new OracleIntegration();
    this.resonanceCache = new Map();
    this.currentMapping = this.getDefaultMapping();
  }

  public static getInstance(): ResonanceMappingService {
    if (!ResonanceMappingService.instance) {
      ResonanceMappingService.instance = new ResonanceMappingService();
    }
    return ResonanceMappingService.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    // Load seasonal tone from Oracle
    const seasonalTone = await this.oracleIntegration.getSeasonalTone();

    // Apply Oracle's seasonal tone to default mapping
    this.currentMapping = this.applySeasonalAdjustments(
      this.getDefaultMapping(),
      seasonalTone,
    );

    // Listen for emotional state changes from whatever that module exports
    const emotionalStateService: any =
      (emotionalStateModule as any).emotionalStateService ??
      null;

    if (emotionalStateService && typeof emotionalStateService.on === 'function') {
      emotionalStateService.on('stateChange', (state: EmotionalState) => {
        this.handleStateChange(state);
      });
    }

    this.isInitialized = true;
  }

  public getCurrentMapping(): ResonanceMapping {
    return { ...this.currentMapping };
  }

  public async getMappingForState(
    state: EmotionalState,
  ): Promise<ResonanceMapping> {
    const cacheKey = this.generateCacheKey(state);

    // Check cache first
    const cachedMapping = this.resonanceCache.get(cacheKey);
    if (cachedMapping) {
      return { ...cachedMapping };
    }

    // Generate new mapping
    let mapping = this.generateMapping(state);

    // Apply Oracle adjustments
    const oracleAdjustments =
      await this.oracleIntegration.getCurrentAdjustments();
    mapping = this.applyOracleAdjustments(mapping, oracleAdjustments);

    // Apply neurodiverse customizations (type-bridge to utils definition)
    mapping = (applyNeurodiverseAdjustments as any)(
      mapping,
    ) as ResonanceMapping;

    // Cache the mapping
    this.resonanceCache.set(cacheKey, mapping);

    return { ...mapping };
  }

  private handleStateChange(state: EmotionalState): void {
    this.getMappingForState(state)
      .then((mapping) => {
        this.currentMapping = mapping;
        this.emitMappingUpdate();
      })
      .catch((error) => {
        console.error('Resonance mapping error:', error);
        // Fallback to safe mapping
        this.currentMapping = this.getSafeMapping(state.resonanceLevel);
        this.emitMappingUpdate();
      });
  }

  private emitMappingUpdate(): void {
    try {
      const event = new CustomEvent<ResonanceMapping>('resonanceMappingUpdate', {
        detail: this.currentMapping,
      });
      window.dispatchEvent(event);
    } catch (err) {
      // In non-browser environments, just swallow
      console.warn('emitMappingUpdate failed (likely non-DOM env)', err);
    }
  }

  private generateMapping(state: EmotionalState): ResonanceMapping {
    const baseMapping = this.getBaseMapping(state.resonanceLevel);

    // Apply cognitive load adjustments
    if (state.cognitiveLoad > 0.7) {
      return this.applyHighLoadAdjustments(baseMapping);
    } else if (state.cognitiveLoad > 0.5) {
      return this.applyMediumLoadAdjustments(baseMapping);
    }

    return baseMapping;
  }

  private getBaseMapping(level: ResonanceLevel): ResonanceMapping {
    const mappings: Record<ResonanceLevel, ResonanceMapping> = {
      calm: {
        uiDensity: 'balanced',
        animationIntensity: 'gentle',
        colorContrast: 'medium',
        contentComplexity: 'normal',
        toneProfile: 'warm',
        cognitiveLoadReduction: 0.2,
        agentBehavior: 'standard',
        voicePacing: 'moderate',
      },
      engaged: {
        uiDensity: 'focused',
        animationIntensity: 'moderate',
        colorContrast: 'medium-high',
        contentComplexity: 'detailed',
        toneProfile: 'supportive',
        cognitiveLoadReduction: 0.1,
        agentBehavior: 'engaged',
        voicePacing: 'moderate',
      },
      stressed: {
        uiDensity: 'minimal',
        animationIntensity: 'none',
        colorContrast: 'high',
        contentComplexity: 'simplified',
        toneProfile: 'reassuring',
        cognitiveLoadReduction: 0.4,
        agentBehavior: 'calming',
        voicePacing: 'slower',
      },
      overwhelmed: {
        uiDensity: 'minimal',
        animationIntensity: 'none',
        colorContrast: 'very-high',
        contentComplexity: 'minimal',
        toneProfile: 'reassuring',
        cognitiveLoadReduction: 0.6,
        agentBehavior: 'protective',
        voicePacing: 'slowest',
      },
    };

    return { ...mappings[level] };
  }

  private applyHighLoadAdjustments(mapping: ResonanceMapping): ResonanceMapping {
    return {
      ...mapping,
      uiDensity: 'minimal',
      animationIntensity: 'none',
      contentComplexity: 'minimal',
      cognitiveLoadReduction: Math.min(
        mapping.cognitiveLoadReduction + 0.2,
        0.8,
      ),
      voicePacing:
        mapping.voicePacing === 'slowest' ? 'slowest' : 'slower',
    };
  }

  private applyMediumLoadAdjustments(
    mapping: ResonanceMapping,
  ): ResonanceMapping {
    return {
      ...mapping,
      contentComplexity:
        mapping.contentComplexity === 'minimal'
          ? 'minimal'
          : 'simplified',
      cognitiveLoadReduction: Math.min(
        mapping.cognitiveLoadReduction + 0.1,
        0.7,
      ),
      voicePacing:
        mapping.voicePacing === 'slower' ||
        mapping.voicePacing === 'slowest'
          ? mapping.voicePacing
          : 'moderate',
    };
  }

  private applySeasonalAdjustments(
    mapping: ResonanceMapping,
    seasonalTone: string,
  ): ResonanceMapping {
    const seasonKey = (seasonalTone || '').toLowerCase();
    const seasonMap: Record<string, Partial<ResonanceMapping>> = {
      winter: {
        colorContrast: 'high',
        toneProfile: 'reassuring',
        voicePacing: 'slower',
      },
      summer: {
        colorContrast: 'medium',
        toneProfile: 'warm',
        voicePacing: 'moderate',
      },
      spring: {
        animationIntensity: 'gentle',
        toneProfile: 'supportive',
      },
      autumn: {
        colorContrast: 'medium-high',
        toneProfile: 'warm',
      },
    };

    return {
      ...mapping,
      ...(seasonMap[seasonKey] || {}),
    };
  }

  private applyOracleAdjustments(
    mapping: ResonanceMapping,
    adjustments: Partial<ResonanceMapping>,
  ): ResonanceMapping {
    return {
      ...mapping,
      ...adjustments,
    };
  }

  private getSafeMapping(level: ResonanceLevel): ResonanceMapping {
    const safeMapping = this.getBaseMapping(level);
    return {
      ...safeMapping,
      uiDensity: 'minimal',
      animationIntensity: 'none',
      contentComplexity: 'simplified',
      cognitiveLoadReduction: 0.5,
    };
  }

  private getDefaultMapping(): ResonanceMapping {
    return this.getBaseMapping('calm');
  }

  private generateCacheKey(state: EmotionalState): string {
    return `${state.resonanceLevel}-${Math.floor(
      state.cognitiveLoad * 10,
    )}-${state.toneProfile}`;
  }
}

// Export singleton instance
export const resonanceMappingService = ResonanceMappingService.getInstance();
