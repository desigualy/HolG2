// utils/bookingAccessibility.ts

export const applyBookingAccessibility = (): void => {
  if (typeof document === 'undefined') return;

  // Add skip navigation link
  const existing = document.getElementById('booking-skip-link');
  if (existing) return; // avoid duplicates

  const skipLink = document.createElement('a');
  skipLink.id = 'booking-skip-link';
  skipLink.href = '#booking-content';
  skipLink.innerText = 'Skip to booking content';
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
    mainContent.id = 'booking-content';
    mainContent.tabIndex = -1;
  }

  // Set up print styles
  const styleId = 'booking-print-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
      @media print {
        body > *:not(main) {
          display: none !important;
        }
        main {
          padding: 0;
          margin: 0;
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }
};
