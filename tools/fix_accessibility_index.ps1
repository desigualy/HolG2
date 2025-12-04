$target = 'C:\Users\Lenovo PC\Downloads\New folder\HolidayGo2.com.no-dev-overlay.burn1\hooks\accessibility\index.ts'
$content = @'
'use client';

// Central export hub for accessibility-related hooks.
// This replaces the previous placeholder implementation and
// re-exports the concrete, typed hooks used across the app.

export { useAccessibilityFlags } from './useAccessibilityFlags';
export { useDyslexiaFont } from './useDyslexiaFont';
export { useFontScaler } from './useFontScaler';
export { useNeurodiversityProfile } from './useNeurodiversityProfile';
export { useReducedMotion } from './useReducedMotion';
export { useResizeObserver } from './useResizeObserver';
export { useScrollPosition } from './useScrollPosition';
export { useVoiceControl } from './useVoiceControl';
export { useVoiceNav } from './useVoiceNav';

// Backwards-compatible alias for any callers that expect `useVoiceNavigation`.
// The implementation lives in `useVoiceNav`, but we re-export it under a
// more descriptive name as well.
export { useVoiceNav as useVoiceNavigation } from './useVoiceNav';
'@
Set-Content -LiteralPath $target -Value $content -Encoding UTF8
Write-Host "Rewrote $target"
