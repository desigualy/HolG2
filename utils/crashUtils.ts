/**
 * Captures and processes crash signals
 */
export const captureCrashSignal = (error: Error) => {
  const crashData = {
    timestamp: new Date().toISOString(),
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 5).join('|')
    },
    location: window.location.href,
    userAgent: navigator.userAgent
  };
  
  // Send to crash reporting service
  if (navigator.onLine) {
    navigator.sendBeacon('/api/crash-report', JSON.stringify(crashData));
  }
  
  // Store locally for session recovery
  localStorage.setItem('lastCrashSignal', JSON.stringify(crashData));
};

/**
 * Retrieves the last crash signal
 */
export const getLastCrashSignal = () => {
  const signal = localStorage.getItem('lastCrashSignal');
  return signal ? JSON.parse(signal) : null;
};