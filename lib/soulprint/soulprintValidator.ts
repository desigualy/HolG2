import { type Soulprint } from '@/types/soulprint';

export class SoulprintValidator {
  private readonly MAX_HISTORY_AGE = 365 * 24 * 60 * 60 * 1000; // 1 year

  public validate(soulprint: Soulprint): void {
    if (!this.isValidId(soulprint.id)) {
      throw new Error('Invalid soulprint ID format');
    }
    
    if (!soulprint.resonanceHistory || !Array.isArray(soulprint.resonanceHistory)) {
      throw new Error('Invalid resonance history');
    }
    
    if (!['calm', 'engaged', 'stressed', 'overwhelmed'].includes(soulprint.emotionalBaseline)) {
      throw new Error('Invalid emotional baseline');
    }
    
    this.validateHistory(soulprint.resonanceHistory);
  }

  private isValidId(id: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  }

  private validateHistory(history: any[]): void {
    const now = Date.now();
    
    for (const entry of history) {
      if (!entry.timestamp || new Date(entry.timestamp).toString() === 'Invalid Date') {
        throw new Error('Invalid history entry timestamp');
      }
      
      const entryTime = new Date(entry.timestamp).getTime();
      if (now - entryTime > this.MAX_HISTORY_AGE) {
        throw new Error('History entry too old');
      }
      
      if (!['calm', 'engaged', 'stressed', 'overwhelmed'].includes(entry.resonanceLevel)) {
        throw new Error('Invalid resonance level in history');
      }
      
      if (typeof entry.cognitiveLoad !== 'number' || 
          entry.cognitiveLoad < 0 || 
          entry.cognitiveLoad > 1) {
        throw new Error('Invalid cognitive load value');
      }
    }
  }
}