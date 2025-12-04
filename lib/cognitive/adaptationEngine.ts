// lib/cognitive/adaptationEngine.ts
import { storeLocal, getLocal } from '../../utils/offlineCache';
import { applyToneSofteners as applyDomToneSofteners } from '../emotional/toneSofteners';

// Current adaptations state
let activeAdaptations: string[] = [];

export const applyCognitiveAdaptations = (adaptations: string[]) => {
  // Reset previous adaptations
  resetAdaptations();
  
  // Apply new adaptations
  adaptations.forEach(adaptation => {
    switch (adaptation) {
      case 'simplify-interface':
        document.documentElement.classList.add('simplified-ui');
        break;
      
      case 'reduce-choices':
        document.querySelectorAll('.complex-choice').forEach(el => {
          el.classList.add('hidden');
        });
        break;
      
      case 'enhance-text-legibility':
        document.documentElement.classList.add('dyslexia-mode');
        break;
      
      case 'slow-pacing':
        document.documentElement.classList.add('slow-pacing');
        break;
      
      case 'activate-calm-protocol':
        // Use DOM calming pipeline, not text-tone softener
        applyDomToneSofteners('high');
        document.documentElement.classList.add('calm-protocol-active');
        break;
    }
  });
  
  // Store active adaptations
  activeAdaptations = [...adaptations];
  storeLocal('active_adaptations', activeAdaptations);
};

export const resetAdaptations = () => {
  // Remove all adaptation classes
  const classesToRemove = [
    'simplified-ui',
    'dyslexia-mode',
    'slow-pacing',
    'calm-protocol-active'
  ];
  
  classesToRemove.forEach(cls => {
    document.documentElement.classList.remove(cls);
  });
  
  // Show hidden elements
  document.querySelectorAll('.complex-choice.hidden').forEach(el => {
    el.classList.remove('hidden');
  });
  
  activeAdaptations = [];
  storeLocal('active_adaptations', []);
};

export const getActiveAdaptations = (): string[] => {
  return [...activeAdaptations];
};

// Initialize from local storage on load
window.addEventListener('DOMContentLoaded', () => {
  const savedAdaptations = getLocal<string[]>('active_adaptations') || [];
  if (savedAdaptations.length > 0) {
    applyCognitiveAdaptations(savedAdaptations);
  }
});
