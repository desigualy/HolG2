// utils/deviceUtils.ts
export const isIOS = () => {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
};

export const isAndroid = () => {
  return /Android/.test(navigator.userAgent);
};

export const isMobile = () => {
  return isIOS() || isAndroid();
};

export const isPWAInstalled = () => {
  return window.matchMedia('(display-mode: standalone)').matches;
};