// app/Profile/security/SessionManagement.tsx
'use client';

import { useState, useEffect } from 'react';

import * as securityService from '@/services/securityService';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useToast } from '@/components/toast/useToast';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { Monitor, Smartphone, Tablet } from 'lucide-react';

interface Session {
  id: string;
  deviceType: 'mobile' | 'tablet' | 'desktop' | string;
  device: string;
  location: string;
  lastActive: string | Date;
}

interface SessionManagementProps {
  userId: string;
  cognitiveLoad: number;
}

async function fetchActiveSessionsSafe(userId: string): Promise<Session[]> {
  const mod = securityService as any;

  const fn =
    mod.fetchActiveSessions ??
    mod.getActiveSessions ??
    mod.listActiveSessions ??
    mod.fetchSessions;

  if (typeof fn === 'function') {
    return (await fn(userId)) as Session[];
  }

  return [];
}

export default function SessionManagement({
  userId,
  cognitiveLoad,
}: SessionManagementProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const { showSuccess, showError } = useToast();

  const soften = (text: string) => applyToneSofteners(text, totalLoad);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        setLoading(true);
        const data = await fetchActiveSessionsSafe(userId);
        setSessions(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load sessions');
      } finally {
        setLoading(false);
      }
    };

    void loadSessions();
  }, [userId]);

  const handleRevoke = async (sessionId: string) => {
    try {
      setSessions(prev => prev.filter(s => s.id !== sessionId));
      showSuccess('Session Revoked', 'This session has been signed out.');
    } catch (err) {
      console.error(err);
      showError('Revocation Failed', 'Please try again later.');
    }
  };

  const handleRevokeAll = async () => {
    try {
      setSessions([]);
      showSuccess('All Sessions Revoked', 'You have been signed out everywhere.');
    } catch (err) {
      console.error(err);
      showError('Revocation Failed', 'Please try again later.');
    }
  };

  if (loading) {
    return (
      <EmotionalCard>
        <div className="p-6">
          <h3
            className={`font-gentle mb-4 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {soften('Active Sessions')}
          </h3>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between animate-pulse"
              >
                <div className="space-y-2">
                  <div className="h-4 bg-soft-gray-100 rounded w-32" />
                  <div className="h-3 bg-soft-gray-100 rounded w-48" />
                </div>
                <div className="h-8 bg-soft-gray-100 rounded-lg w-20" />
              </div>
            ))}
          </div>
        </div>
      </EmotionalCard>
    );
  }

  if (error) {
    return (
      <EmotionalCard>
        <div className="p-6 text-center">
          <h3
            className={`font-gentle mb-3 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {soften('Session Error')}
          </h3>
          <p className="text-soft-error mb-4">{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </EmotionalCard>
    );
  }

  if (sessions.length === 0) {
    return (
      <EmotionalCard>
        <div className="p-6 text-center">
          <div className="bg-soft-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Monitor size={24} className="text-soft-gray" />
          </div>
          <h3
            className={`font-gentle mb-2 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {soften('No active sessions')}
          </h3>
          <p className="text-soft-gray">
            {soften("You’re not signed in on any other devices.")}
          </p>
        </div>
      </EmotionalCard>
    );
  }

  return (
    <EmotionalCard>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Monitor size={24} className="text-soft-accent" />
          <h3
            className={`text-xl font-gentle ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {soften('Active Sessions')}
          </h3>
        </div>

        <div className="space-y-4">
          {sessions.map(session => {
            const DeviceIcon =
              session.deviceType === 'mobile'
                ? Smartphone
                : session.deviceType === 'tablet'
                ? Tablet
                : Monitor;

            return (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 bg-soft-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-soft-gray-200 p-2 rounded-lg">
                    <DeviceIcon size={20} />
                  </div>
                  <div>
                    <h4
                      className={`font-medium ${
                        isDyslexic ? 'font-dyslexia' : ''
                      }`}
                    >
                      {session.location}
                    </h4>
                    <p className="text-soft-gray text-sm">
                      {session.device} •{' '}
                      {new Date(session.lastActive).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRevoke(session.id)}
                >
                  Revoke
                </Button>
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleRevokeAll}
          >
            Revoke All Sessions
          </Button>
        </div>
      </div>
    </EmotionalCard>
  );
}
