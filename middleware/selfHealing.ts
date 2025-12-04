// -----------------------------------------------------------------------------
// Fix: Define HEALTH_CHECK_INTERVAL before use
// -----------------------------------------------------------------------------
const HEALTH_CHECK_INTERVAL = 30000; // 30 seconds

try {
  const timer = setInterval(performHealthChecks, HEALTH_CHECK_INTERVAL);
  // Node-only optimisation; harmless if missing
  const anyTimer = timer as any;
  if (anyTimer && typeof anyTimer.unref === 'function') {
    anyTimer.unref();
  }
} catch {
  // Ignore if environment doesn’t support timers in this way
}

function performHealthChecks(): void {
  throw new Error("Function not implemented.");
}
