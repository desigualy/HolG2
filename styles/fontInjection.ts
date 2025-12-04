/**
 * Injects OpenDyslexic font faces into document
 */
export const injectFontFaces = () => {
  if (document.getElementById('opendyslexic-font')) return;
  
  const style = document.createElement('style');
  style.id = 'opendyslexic-font';
  style.textContent = `
    @font-face {
      font-family: 'OpenDyslexic';
      font-style: normal;
      font-weight: 400;
      src: url('/fonts/OpenDyslexic-Regular.otf') format('opentype');
    }
    @font-face {
      font-family: 'OpenDyslexic';
      font-style: italic;
      font-weight: 400;
      src: url('/fonts/OpenDyslexic-Italic.otf') format('opentype');
    }
    @font-face {
      font-family: 'OpenDyslexic';
      font-style: normal;
      font-weight: 700;
      src: url('/fonts/OpenDyslexic-Bold.otf') format('opentype');
    }
    @font-face {
      font-family: 'OpenDyslexic';
      font-style: italic;
      font-weight: 700;
      src: url('/fonts/OpenDyslexic-BoldItalic.otf') format('opentype');
    }
  `;
  
  document.head.appendChild(style);
};