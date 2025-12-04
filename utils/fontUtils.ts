// utils/fontUtils.ts

// Local structural type for font face configuration
export interface FontFaceConfig {
  fontFamily: string;
  fontStyle: string;
  fontWeight: string | number;
  src: string;
}

/**
 * Injects a font face declaration
 */
export const injectFontFace = (config: FontFaceConfig): void => {
  if (typeof document === 'undefined') return;

  const styleId = `font-face-${config.fontFamily}`;
  if (document.getElementById(styleId)) {
    return; // already injected
  }

  const fontFace = `
    @font-face {
      font-family: '${config.fontFamily}';
      font-style: ${config.fontStyle};
      font-weight: ${config.fontWeight};
      src: ${config.src};
      font-display: swap;
    }
  `;

  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = fontFace;
  document.head.appendChild(style);
};

/**
 * Removes a font face declaration
 */
export const removeFontFace = (fontFamily: string): void => {
  if (typeof document === 'undefined') return;

  const styleElement = document.getElementById(`font-face-${fontFamily}`);
  if (styleElement && styleElement.parentNode) {
    styleElement.parentNode.removeChild(styleElement);
  }
};
