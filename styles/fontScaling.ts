// CSS variable name
const FONT_SCALE_VAR = '--font-scale';

/**
 * Applies font scaling to document
 * 
 * @param {number} scale - Font scale factor
 * @param {number} duration - Transition duration in ms
 */
export const applyFontScaling = (scale: number, duration: number = 300) => {
  const html = document.documentElement;
  
  // Set CSS variable
  html.style.setProperty(FONT_SCALE_VAR, scale.toString());
  
  // Apply transition
  html.style.transition = `font-size ${duration}ms ease, line-height ${duration}ms ease`;
  
  // Apply scaling
  const baseFontSize = 16 * scale;
  html.style.fontSize = `${baseFontSize}px`;
  
  // Remove transition after animation completes
  setTimeout(() => {
    html.style.transition = '';
  }, duration + 50);
};

/**
 * Removes font scaling from document
 */
export const removeFontScaling = () => {
  const html = document.documentElement;
  html.style.removeProperty(FONT_SCALE_VAR);
  html.style.removeProperty('font-size');
  html.style.removeProperty('line-height');
  html.style.removeProperty('transition');
};

/**
 * Gets current font scale factor
 * 
 * @returns {number} Current font scale
 */
export const getCurrentFontScale = (): number => {
  const html = document.documentElement;
  const scaleValue = html.style.getPropertyValue(FONT_SCALE_VAR);
  
  if (scaleValue) {
    return parseFloat(scaleValue);
  }
  
  // Fallback to computed font size
  const baseSize = parseFloat(getComputedStyle(html).fontSize);
  return baseSize / 16;
};