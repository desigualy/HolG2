// utils/colorUtils.ts
export const softContrastPalette = {
  blue: '#5D8AA8',   // Soft blue
  green: '#7BA05B',  // Calm green
  gold: '#B29753',   // Gentle gold
  red: '#C1666B',    // Muted red
  purple: '#8A7F8D'  // Subtle purple
};

// WCAG-compliant contrast ratios
export const getAccessibleTextColor = (bgColor: string) => {
  // Convert hex to RGB
  const r = parseInt(bgColor.substr(1, 2), 16) / 255;
  const g = parseInt(bgColor.substr(3, 2), 16) / 255;
  const b = parseInt(bgColor.substr(5, 2), 16) / 255;
  
  // Calculate luminance
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  
  // Return white or black based on luminance
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

// Resonance to color mapping
export const resonanceToColor = (resonance: number) => {
  if (resonance < 0.3) return softContrastPalette.blue;
  if (resonance < 0.6) return softContrastPalette.green;
  return softContrastPalette.gold;
};