// utils/privacyAccessibility.ts

export const applyPrivacyAccessibility = (): void => {
  if (typeof document === 'undefined') return;

  // Add skip navigation link
  const existing = document.getElementById('privacy-skip-link');
  if (existing) return; // avoid duplicates

  const skipLink = document.createElement('a');
  skipLink.id = 'privacy-skip-link';
  skipLink.href = '#privacy-content';
  skipLink.innerText = 'Skip to privacy content';
  skipLink.style.position = 'absolute';
  skipLink.style.top = '-40px';
  skipLink.style.left = '0';
  skipLink.style.background = 'white';
  skipLink.style.padding = '8px';
  skipLink.style.zIndex = '10000';
  skipLink.style.outline = 'none';

  skipLink.addEventListener('focus', () => {
    skipLink.style.top = '0';
  });

  skipLink.addEventListener('blur', () => {
    skipLink.style.top = '-40px';
  });

  document.body.prepend(skipLink);

  // Set main content ID
  const mainContent = document.querySelector('main');
  if (mainContent instanceof HTMLElement) {
    mainContent.id = 'privacy-content';
    mainContent.tabIndex = -1;
  }
};
