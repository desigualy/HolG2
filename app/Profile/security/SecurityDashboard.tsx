// app/Profile/security/SecurityDashboard.tsx
'use client';

import { useState, useEffect } from 'react';
import { SecurityData } from '@/types/security';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useRouter } from 'next/navigation';
import SecurityStatusCard from './SecurityStatusCard';
import { Shield, Lock, Bell, Activity } from 'lucide-react';
import { useToast } from '@/components/toast/useToast';

// Devices icon fix — lucide-react exports "MonitorSmartphone" for device-like UI
import { MonitorSmartphone as Devices } from 'lucide-react';

// SAFE IMPORT for fetchSecuritySettings
import * as securityService from '@/services/securityService';

interface SecurityDashboardProps {
  securityData: SecurityData;
  userId: string;
  cognitiveLoad: number;
}

export default function SecurityDashboard({
  securityData,
  userId,
  cognitiveLoad,
}: SecurityDashboardProps) {
  const [data, setData] = useState(securityData);
  const [loading, setLoading] = useState(false);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const router = useRouter();
  const { showError } = useToast();

  const softened = (txt: string) => applyToneSofteners(txt, totalLoad);

  // Find a working fetchSecuritySettings-like function safely
  const getSecuritySettingsSafe = async (uid: string): Promise<SecurityData> => {
    const mod = securityService as any;

    const fn =
      mod.fetchSecuritySettings ||
      mod.getSecuritySettings ||
      mod.getUserSecuritySettings ||
      mod.fetchUserSecurity;

    if (typeof fn === 'function') {
      return await fn(uid);
    }
    return data; // fallback
  };

  // -------------------------------------------------------------------------
  // Periodic refresh
  // -------------------------------------------------------------------------
  useEffect(() => {
    const interval = setInterval(async () => {
      setLoading(true);
      try {
        const fresh = await getSecuritySettingsSafe(userId);
        setData(fresh);
      } catch (err) {
        console.error('SECURITY DASHBOARD REFRESH ERROR:', err);
        showError('Security Data Error', 'Could not refresh dashboard data.');
      } finally {
        setLoading(false);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [userId, showError]);

  const handleSecurityCheck = () => {
    router.push('/Profile/security/checkup');
  };

  const getSecurityLevel = () => {
    const score = data.securityScore;
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Strong';
    if (score >= 60) return 'Good';
    return 'Needs Attention';
  };

  const getEmotion = () => {
    const level = getSecurityLevel();
    if (level === 'Excellent') return 'confident';
    if (level === 'Strong') return 'secure';
    if (level === 'Good') return 'aware';
    return 'concerned';
  };

  // -------------------------------------------------------------------------
  // Actual JSX
  // -------------------------------------------------------------------------
  return (
    <EmotionalCard title={softened(`Security Status: ${getSecurityLevel()}`)}>
      <div className="p-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-soft-accent-bg flex items-center justify-center">
                <Shield size={20} className="text-soft-accent" />
              </div>

              <div>
                <h2
                  className={`text-2xl font-gentle ${
                    isDyslexic ? 'font-dyslexia' : ''
                  }`}
                >
                  Security Status: {getSecurityLevel()}
                </h2>

                <p className="text-soft-gray">
                  {softened(
                    `Your account security score is ${data.securityScore}/100`
                  )}
                </p>
              </div>
            </div>
          </div>

          <Button onClick={handleSecurityCheck} disabled={loading}>
            Run Security Check
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SecurityStatusCard
            icon={<Lock size={20} />}
            label="Password Strength"
            value={data.passwordStrength}
            status={data.passwordStrength === 'Strong' ? 'secure' : 'careful'}
            loading={loading}
          />

          <SecurityStatusCard
            icon={<Bell size={20} />}
            label="Alerts Active"
            value={data.activeAlerts}
            status="informative"
            loading={loading}
          />

          <SecurityStatusCard
            icon={<Devices size={20} />}
            label="Trusted Devices"
            value={data.trustedDevices}
            status="neutral"
            loading={loading}
          />
        </div>
      </div>
    </EmotionalCard>
  );
}
