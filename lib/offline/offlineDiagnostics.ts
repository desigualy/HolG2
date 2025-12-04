// lib/offline/offlineDiagnostics.ts
import { getFallbackMessage } from '@/lib/agents/missTriv';

type OfflineErrorCause = 'airplane' | 'signal' | 'outage' | 'generic';

export async function detectOfflineCause(): Promise<OfflineErrorCause> {
  if (typeof navigator === 'undefined') return 'generic';
  
  try {
    // Check for airplane mode
    // @ts-ignore - experimental API
    if (navigator.connection?.type === 'none') {
      return 'airplane';
    }
    
    // Check for very poor connection
    // @ts-ignore - experimental API
    const connection = navigator.connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    if (connection) {
      if (connection.downlink < 0.1) return 'signal';
      if (connection.effectiveType === 'slow-2g') return 'signal';
    }
    
    // Check for known service outage
    if (await checkServiceStatus() === 'outage') {
      return 'outage';
    }
    
    return 'generic';
  } catch (error) {
    console.error('Offline diagnostics failed', error);
    return 'generic';
  }
}

async function checkServiceStatus(): Promise<'ok' | 'outage' | 'unknown'> {
  try {
    // This would normally ping a status endpoint, but in offline mode we check cache
    const lastStatus = localStorage.getItem('holidaygo-service-status');
    
    if (lastStatus === 'outage') {
      return 'outage';
    }
    
    // Check if we have a cached outage report
    const outageReport = localStorage.getItem('holidaygo-outage-report');
    if (outageReport) {
      const { expires } = JSON.parse(outageReport);
      if (new Date(expires) > new Date()) {
        return 'outage';
      }
    }
    
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

// lib/offline/errorReporting.ts
type ErrorReport = {
  type: string;
  resonance: number;
  cause: string;
  timestamp: string;
  additionalData?: Record<string, any>;
};

export async function saveErrorReport(report: ErrorReport): Promise<void> {
  try {
    // Save to localStorage for later sync
    const reports = JSON.parse(localStorage.getItem('offline-error-reports') || '[]');
    reports.push(report);
    localStorage.setItem('offline-error-reports', JSON.stringify(reports));
    
    // Try to sync immediately if online
    if (navigator.onLine) {
      await syncErrorReports();
    }
  } catch (error) {
    console.warn('Error report save failed', error);
  }
}

export async function syncErrorReports(): Promise<void> {
  try {
    const reports = JSON.parse(localStorage.getItem('offline-error-reports') || '[]');
    if (reports.length === 0) return;
    
    // This would be a real API call in production
    // await fetch('/api/error-reports', { method: 'POST', body: JSON.stringify(reports) });
    
    // Clear after successful sync
    localStorage.removeItem('offline-error-reports');
  } catch (error) {
    console.error('Error report sync failed', error);
  }
}

// lib/audio/resonanceAudio.ts
export function playResonanceSound(resonance: number): void {
  try {
    // Simplified implementation for offline use
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 250 + (resonance * 100);
    gainNode.gain.value = 0.2;
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start();
    setTimeout(() => oscillator.stop(), 300);
  } catch (error) {
    console.warn('Audio not available offline', error);
  }
}
