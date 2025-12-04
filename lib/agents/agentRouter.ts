// lib/agents/agentRouter.ts
import { EmotionalStateService } from '@/services/emotional/emotionalStateService';
import { ResonanceMappingService } from '@/services/emotional/resonanceMappingService';
import * as AgentFactory from '@/lib/agents/agentFactory';

// Local structural type: what this router actually needs
type AgentResponse = {
  content: string;
  [key: string]: any;
};

export class AgentRouter {
  public static async route(
    input: string,
    toneAnalysis: any
  ): Promise<AgentResponse> {
    const emotionalService = new EmotionalStateService();
    const resonanceService = ResonanceMappingService.getInstance();
    const emotionState = emotionalService.getState();

    // Determine which agent should handle the request
    const agentType = this.selectAgent(input, toneAnalysis, emotionState);

    // Create the agent via factory module (runtime factory, typed loosely)
    const agent = (AgentFactory as any).createAgent(agentType);

    // Process the request
    const response: AgentResponse = await agent.process(input, emotionState);

    // Apply resonance mapping to response
    const mapping = resonanceService.getCurrentMapping();
    return this.applyResonanceMapping(response, mapping);
  }

  private static selectAgent(
    input: string,
    toneAnalysis: any,
    emotionState: any
  ): string {
    // High urgency or stress goes to Miss Triv
    if (
      toneAnalysis?.urgency > 0.1 ||
      emotionState?.resonanceLevel === 'stressed'
    ) {
      return 'MissTriv';
    }

    // Travel-related queries
    if (/\b(travel|flight|hotel|itinerary|destination)\b/i.test(input)) {
      return 'MsTravElle';
    }

    // Emotional support
    if (
      toneAnalysis?.negativity > 0.1 ||
      /\b(sad|angry|frustrated|help)\b/i.test(input)
    ) {
      return 'He@l';
    }

    // General conversation
    return 'Ch@';
  }

  private static applyResonanceMapping(
    response: AgentResponse,
    mapping: any
  ): AgentResponse {
    if (!mapping) return response;

    // Apply cognitive load reduction
    if (mapping.cognitiveLoadReduction > 0.3) {
      return {
        ...response,
        content: this.simplifyContent(response.content),
      };
    }
    return response;
  }

  private static simplifyContent(content: string): string {
    return content
      .replace(/\bhowever\b/gi, 'but')
      .replace(/\bconsequently\b/gi, 'so')
      .replace(/, /g, ' ')
      .replace(/; /g, '. ')
      .replace(/\(.*?\)/g, '') // Remove parentheses
      .replace(/\s{2,}/g, ' '); // Remove extra spaces
  }
}
