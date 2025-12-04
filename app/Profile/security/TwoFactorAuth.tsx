// app/Profile/security/TwoFactorAuth.tsx
'use client';

import { useState } from 'react';
import { toggleTwoFactorAuth, setupTwoFactor } from './actions';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useToast } from '@/components/toast/useToast';
import { Shield, Smartphone } from 'lucide-react';
import EmotionalCard from '@/components/ui/EmotionalCard';

interface TwoFactorAuthProps {
  userId: string;
  enabled: boolean;
  cognitiveLoad: number;
}

export default function TwoFactorAuth({
  userId,
  enabled,
  cognitiveLoad
}: TwoFactorAuthProps) {
  const [isEnabled, setIsEnabled] = useState(enabled);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const { showSuccess, showError, showWarning } = useToast();

  const soften = (text: string) => applyToneSofteners(text, totalLoad);

  const handleToggle = async () => {
    try {
      setLoading(true);

      if (!isEnabled) {
        setIsSettingUp(true);

        const result = await setupTwoFactor(userId);
        if (result.success) {
          setQrCode(result.qrCode || '');
          setBackupCodes(result.backupCodes || []);
        } else {
          showWarning(
            'Setup Failed',
            result.message || 'Could not setup 2FA'
          );
        }
      } else {
        const result = await toggleTwoFactorAuth(userId, false);

        if (result.success) {
          setIsEnabled(false);
          showSuccess(
            '2FA Disabled',
            'Two-factor authentication has been turned off'
          );
        } else {
          showWarning(
            'Failed to Disable',
            result.message || 'Could not disable 2FA'
          );
        }
      }
    } catch (err) {
      console.error(err);
      showError(
        'Operation Failed',
        'Please try again later'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSetup = async () => {
    try {
      setLoading(true);

      const result = await toggleTwoFactorAuth(userId, true);
      if (result.success) {
        setIsEnabled(true);
        setIsSettingUp(false);
        showSuccess(
          '2FA Enabled',
          'Two-factor authentication is now active'
        );
      } else {
        showWarning(
          'Verification Failed',
          result.message || 'Could not enable 2FA'
        );
      }
    } catch (err) {
      console.error(err);
      showError(
        'Operation Failed',
        'Please try again later'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <EmotionalCard title="Two-Factor Authentication">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield size={24} className="text-soft-accent" />
          <h3
            className={`text-xl font-gentle ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            Two-Factor Authentication
          </h3>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className={isDyslexic ? 'font-dyslexia' : ''}>
            {isEnabled
              ? soften('2FA is currently protecting your account')
              : soften('Add an extra layer of security to your account')}
          </p>

          <div className="flex items-center">
            <span className={`mr-3 ${isDyslexic ? 'font-dyslexia' : ''}`}>
              {isEnabled ? 'On' : 'Off'}
            </span>

            <button
              onClick={handleToggle}
              disabled={loading}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isEnabled ? 'bg-soft-success' : 'bg-soft-gray-300'
              }`}
              aria-label="Toggle two-factor authentication"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {isSettingUp && (
          <div className="bg-soft-gray-50 rounded-xl p-6 space-y-6">
            <div className="text-center">
              <h4
                className={`font-medium mb-3 ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              >
                {soften('Set Up Authenticator App')}
              </h4>
              <p className="text-soft-gray mb-4">
                {soften('Scan the QR code with your authenticator app')}
              </p>

              {qrCode ? (
                <img
                  src={qrCode}
                  alt="QR Code for 2FA setup"
                  className="w-48 h-48 mx-auto"
                />
              ) : (
                <div className="bg-soft-gray-100 w-48 h-48 mx-auto flex items-center justify-center">
                  <Smartphone size={40} className="text-soft-gray" />
                </div>
              )}
            </div>

            <div>
              <h4
                className={`font-medium mb-3 ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              >
                {soften('Backup Codes')}
              </h4>
              <p className="text-soft-gray mb-4">
                {soften(
                  'Save these codes in a secure place. Each code can be used once.'
                )}
              </p>

              <div className="grid grid-cols-2 gap-3">
                {backupCodes.map((code, i) => (
                  <div
                    key={i}
                    className="bg-white border border-soft-gray-200 rounded-lg p-3 text-center font-mono"
                  >
                    {code}
                  </div>
                ))}
              </div>
            </div>

            <Button
              onClick={handleCompleteSetup}
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Completing Setup...' : 'Complete Setup'}
            </Button>
          </div>
        )}
      </div>
    </EmotionalCard>
  );
}
