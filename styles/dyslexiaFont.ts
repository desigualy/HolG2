import { injectFontFaces } from '@/styles/fontInjection';

// CSS class names
const DYSLEXIA_CLASS = 'dyslexia-font';
const TRANSITION_CLASS = 'font-transition';

// Font stack with fallbacks
const DYSLEXIA_FONT_STACK = '"OpenDyslexic", Helvetica, Arial, sans-serif';

/**
 * Applies dyslexia-friendly styles to document
 */
export const applyDyslexiaStyles = () => {
  injectFontFaces();
  
  const styleElement = document.createElement('style');
  styleElement.id = 'dyslexia-styles';
  styleElement.textContent = `
    .${DYSLEXIA_CLASS} {
      font-family: ${DYSLEXIA_FONT_STACK};
      letter-spacing: 0.03em;
      word-spacing: 0.1em;
      line-height: 1.8;
    }
    
    .${DYSLEXIA_CLASS} h1, 
    .${DYSLEXIA_CLASS} h2, 
    .${DYSLEXIA_CLASS} h3 {
      font-weight: 700;
      letter-spacing: 0.05em;
    }
    
    .${TRANSITION_CLASS} {
      transition: font-family 0.3s ease, letter-spacing 0.3s ease;
    }
  `;
  
  document.head.appendChild(styleElement);
  document.documentElement.classList.add(DYSLEXIA_CLASS, TRANSITION_CLASS);
  
  // Remove transition class after animation completes
  setTimeout(() => {
    document.documentElement.classList.remove(TRANSITION_CLASS);
  }, 350);
};

/**
 * Removes dyslexia-friendly styles from document
 */
export const removeDyslexiaStyles = () => {
  const styleElement = document.getElementById('dyslexia-styles');
  if (styleElement) {
    document.head.removeChild(styleElement);
  }
  
  document.documentElement.classList.add(TRANSITION_CLASS);
  document.documentElement.classList.remove(DYSLEXIA_CLASS);
  
  // Remove transition class after animation completes
  setTimeout(() => {
    document.documentElement.classList.remove(TRANSITION_CLASS);
  }, 350);
};

/**
 * Checks if dyslexia font is currently applied
 * 
 * @returns {boolean} Font application status
 */
export const isDyslexiaFontEnabled = (): boolean => {
  return document.documentElement.classList.contains(DYSLEXIA_CLASS);
};