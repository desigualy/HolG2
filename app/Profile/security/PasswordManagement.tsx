// app/Profile/security/PasswordManagement.tsx
'use client';

import { useState, useEffect } from 'react';
import { useFormState, useFormStatus } from 'react-dom';

import { updatePassword } from './actions';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/components/toast/useToast';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import VoiceRecognition from '@/components/voice/VoiceRecognition';

const INITIAL_STATE = {
  success: false,
  message: '',
  strength: 0,
};

// -----------------------------------------------------------------------------
// Submit button
// -----------------------------------------------------------------------------
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      id="submit-password"
      type="submit"
      className="w-full sm:w-auto"
      disabled={pending}
    >
      {pending ? 'Updating Password...' : 'Update Password'}
    </Button>
  );
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------
export default function PasswordManagement({
  userId,
  cognitiveLoad,
}: {
  userId: string;
  cognitiveLoad: number;
}) {
  const [state, formAction] = useFormState(updatePassword, INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);
  const [voiceActive] = useState(false); // kept for possible future wiring

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const { showSuccess, showError } = useToast();

  // NOTE: applyToneSofteners expects a number as second arg
  const softened = (txt: string) => applyToneSofteners(txt, totalLoad);

  useEffect(() => {
    if (state.success) {
      showSuccess(
        'Password Updated',
        state.message || 'Your password has been changed.'
      );
    } else if (state.message) {
      showError('Password Update Failed', state.message);
    }
  }, [state, showSuccess, showError]);

  return (
    <EmotionalCard title={softened('Password Management')}>
      <div className="p-6 space-y-6">
        {/* Heading row with icon lives in content */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-soft-accent/10 flex items-center justify-center">
            {/* Simple lock glyph without importing extra icon just for styling */}
            <span className="text-soft-accent text-sm font-mono">🔒</span>
          </div>
          <h3
            className={`text-xl font-gentle ${
              isDyslexic ? 'font-dyslexia' : ''
            }`.trim()}
          >
            {softened('Secure your account password')}
          </h3>
        </div>

        <form action={formAction} className="space-y-6">
          <input type="hidden" name="userId" value={userId} />

          {state.message && !state.success && (
            <div className="bg-soft-error-bg text-soft-error p-4 rounded-lg">
              {state.message}
            </div>
          )}

          {/* Current Password */}
          <div className="space-y-2">
            <label
              htmlFor="currentPassword"
              className={isDyslexic ? 'font-dyslexia' : ''}
            >
              {softened('Current Password')}
            </label>
            <div className="relative">
              <input
                id="currentPassword"
                name="currentPassword"
                required
                type={showPassword ? 'text' : 'password'}
                className={`w-full p-3 rounded-lg border border-soft-gray-300 ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-soft-gray"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-2">
            <label
              htmlFor="newPassword"
              className={isDyslexic ? 'font-dyslexia' : ''}
            >
              {softened('New Password')}
            </label>
            <div className="relative">
              <input
                id="newPassword"
                name="newPassword"
                required
                type={showPassword ? 'text' : 'password'}
                className={`w-full p-3 rounded-lg border border-soft-gray-300 ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-soft-gray"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {state.strength > 0 && (
              <PasswordStrengthMeter strength={state.strength} />
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <label
              htmlFor="confirmPassword"
              className={isDyslexic ? 'font-dyslexia' : ''}
            >
              {softened('Confirm New Password')}
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                required
                type={showPassword ? 'text' : 'password'}
                className={`w-full p-3 rounded-lg border border-soft-gray-300 ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-soft-gray"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 pt-4">
            <div className="flex items-center gap-3">
              <VoiceRecognition />
              {voiceActive && (
                <span className="text-soft-accent text-sm">Listening…</span>
              )}
            </div>
            <SubmitButton />
          </div>
        </form>
      </div>
    </EmotionalCard>
  );
}
