// components/NewsletterForm.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useVoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import GentleTitle from './ui/GentleTitle';
import ResonanceIndicator from './ui/ResonanceIndicator';
import { cn } from '@/lib/utils/cn';
import { useToast } from './toast/useToast';

const NewsletterForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔧 Use emotional resonance hook (canonical pattern)
  const resonanceContext = useEmotionalResonanceContext() as any;
  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  const { isVoiceActive, registerVoiceCommand, unregisterVoiceCommand } =
    useVoiceContext();
  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoadLevel } = useCognitiveLoad();
  const { toast } = useToast();

  // Apply resonance-based styling based on numeric resonance
  const getResonanceStyle = useCallback(() => {
    const level = Math.max(0, Math.min(1, currentResonance));

    let phase: 'calm' | 'content' | 'uplifted' | 'intense' | 'turbulent' = 'calm';

    if (level < 0.25) {
      phase = 'calm';
    } else if (level < 0.5) {
      phase = 'content';
    } else if (level < 0.7) {
      phase = 'uplifted';
    } else if (level < 0.9) {
      phase = 'intense';
    } else {
      phase = 'turbulent';
    }

    const intensity = level;

    const baseColors: Record<typeof phase, string> = {
      calm: 'rgba(200, 230, 255, 0.92)',
      content: 'rgba(220, 255, 220, 0.92)',
      uplifted: 'rgba(255, 245, 200, 0.92)',
      intense: 'rgba(255, 220, 180, 0.92)',
      turbulent: 'rgba(255, 200, 200, 0.92)',
    };

    return {
      backgroundColor: baseColors[phase],
      borderColor: `rgba(100, 100, 100, ${0.1 + intensity * 0.2})`,
      boxShadow: `0 4px 12px rgba(0, 0, 0, ${0.05 + intensity * 0.05})`,
    };
  }, [currentResonance]);

  // Validate email format
  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Handle form submission
  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      setError(null);

      // Cognitive load protection
      if (cognitiveLoadLevel > 80) {
        toast({
          title: 'Rest First',
          description: 'Your cognitive load is high. Please complete this later.',
          emotion: 'informative',
          duration: 5000,
        });
        return;
      }

      // Validation
      if (!email) {
        setError('Please enter your email address');
        return;
      }

      if (!validateEmail(email)) {
        setError('Please enter a valid email address');
        return;
      }

      if (!consent) {
        setError('Please agree to receive emails');
        return;
      }

      setIsLoading(true);

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Random success (90% success rate)
        const success = Math.random() > 0.1;

        if (success) {
          setIsSuccess(true);
          toast({
            title: 'Welcome Aboard',
            description: "You've been added to our gentle journey newsletter",
            emotion: 'positive',
            duration: 5000,
          });
        } else {
          throw new Error('Subscription service temporarily unavailable');
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Subscription failed';
        setError(message);
        toast({
          title: 'Gentle Notice',
          description: message,
          emotion: 'concerned',
          duration: 5000,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [email, consent, cognitiveLoadLevel, toast],
  );

  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const commands: Record<string, (...args: any[]) => void> = {
      'subscribe to newsletter': () => {
        document.getElementById('newsletter-email')?.focus();
      },
      // Voice layer will normally handle argument mapping; keep handler signature flexible
      'enter email': (spokenEmail: string) => {
        setEmail(spokenEmail);
        document.getElementById('newsletter-email')?.focus();
      },
      'agree to newsletter': () => {
        setConsent(true);
      },
      'submit newsletter': () => {
        handleSubmit();
      },
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach(command => {
        unregisterVoiceCommand(command);
      });
    };
  }, [isVoiceActive, registerVoiceCommand, unregisterVoiceCommand, handleSubmit]);

  // Reset form after success
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        setEmail('');
        setConsent(false);
        setIsSuccess(false);
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [isSuccess]);

  // Cognitive load protection - reduce complexity
  const isSimplified = cognitiveLoadLevel > 60;

  if (isSuccess) {
    return (
      <div
        className={cn(
          'rounded-2xl p-6 transition-all duration-500',
          'flex flex-col items-center justify-center text-center',
          'border-2 backdrop-blur-sm',
        )}
        style={getResonanceStyle()}
        aria-live="polite"
        aria-label="Newsletter subscription success"
      >
        <div className="text-5xl mb-4" aria-hidden="true">
          🎉
        </div>
        <GentleTitle className="text-xl mb-2">
          Welcome to Our Journey Circle
        </GentleTitle>
        <p
          className={cn(
            'mb-4',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          You'll receive gentle travel inspirations soon. You can close this
          message or it will fade shortly.
        </p>
        <button
          onClick={() => setIsSuccess(false)}
          className={cn(
            'px-4 py-2 rounded-lg transition-all',
            'bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
          aria-label="Close success message"
        >
          Continue Exploring
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'rounded-2xl p-6 transition-all duration-500',
        'flex flex-col space-y-4',
        'border-2 backdrop-blur-sm',
      )}
      style={getResonanceStyle()}
      aria-label="Newsletter subscription form"
    >
      <div className="flex items-center justify-between">
        <GentleTitle className="text-xl">Gentle Journey Updates</GentleTitle>
        <ResonanceIndicator size="small" />
      </div>

      <p
        className={cn(
          'opacity-80',
          isDyslexic ? 'font-opendyslexic' : 'font-sans',
        )}
      >
        Receive calm travel inspirations at a pace that respects your focus
      </p>

      <div className="space-y-3">
        <div>
          <label
            htmlFor="newsletter-email"
            className={cn(
              'block mb-1',
              isDyslexic
                ? 'font-opendyslexic font-semibold'
                : 'font-sans font-medium',
            )}
          >
            Email Address
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className={cn(
              'w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all',
              'bg-white bg-opacity-80 backdrop-blur-sm',
              isDyslexic ? 'font-opendyslexic' : 'font-sans',
            )}
            placeholder="your.email@example.com"
            aria-required="true"
            aria-invalid={!!error}
            disabled={isLoading}
          />
        </div>

        {!isSimplified && (
          <div className="flex items-start">
            <input
              id="newsletter-consent"
              type="checkbox"
              checked={consent}
              onChange={e => setConsent(e.target.checked)}
              className="mt-1 mr-2 h-5 w-5 rounded focus:ring-blue-300"
              aria-required="true"
              disabled={isLoading}
            />
            <label
              htmlFor="newsletter-consent"
              className={cn(
                'block',
                isDyslexic ? 'font-opendyslexic' : 'font-sans',
              )}
            >
              I agree to receive gentle travel inspirations. I understand I can
              unsubscribe anytime.
              {isSimplified
                ? ''
                : ' Your email will be handled with care and never shared.'}
            </label>
          </div>
        )}

        {error && (
          <p
            className={cn(
              'text-red-500 py-2 px-3 rounded-lg bg-red-50',
              isDyslexic ? 'font-opendyslexic' : 'font-sans',
            )}
            role="alert"
          >
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={cn(
          'py-3 px-6 rounded-lg transition-all duration-300',
          'flex items-center justify-center',
          'bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2',
          'disabled:opacity-70 disabled:cursor-not-allowed',
          isLoading ? 'animate-pulse' : '',
          isDyslexic
            ? 'font-opendyslexic font-semibold'
            : 'font-sans font-medium',
        )}
        aria-busy={isLoading}
        aria-live="polite"
      >
        {isLoading ? (
          <>
            <span className="animate-spin mr-2">🌀</span>
            Connecting...
          </>
        ) : (
          'Receive Gentle Updates'
        )}
      </button>

      {isSimplified && (
        <p
          className={cn(
            'text-xs opacity-70 italic',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          Simplified view due to cognitive load. We care about your focus.
        </p>
      )}
    </form>
  );
};

export default NewsletterForm;
