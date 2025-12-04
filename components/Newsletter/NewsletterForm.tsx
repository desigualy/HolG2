'use client';

import { useState } from 'react';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';
import { subscribeToNewsletter } from '@/lib/services/newsletterService';
import { getFallbackMessage } from '@/lib/agents/missTriv';

interface NewsletterFormProps {
  resonance: number;
}

export default function NewsletterForm({ resonance }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [frequency, setFrequency] =
    useState<'seasonal' | 'monthly' | 'fortnightly'>('seasonal');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle'
  );
  const [message, setMessage] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setStatus('error');
      setMessage('Please add an email so we know where to whisper.');
      return;
    }

    try {
      setStatus('submitting');
      setMessage('');

      // subscribeToNewsletter expects 3 args (email, frequency, resonance)
      await subscribeToNewsletter(email, frequency, resonance);

      setStatus('success');
      setMessage('All set. We will whisper gently, not spam loudly.');

      // Calm notification – no numeric severity
      triggerCalmNotification('Newsletter subscription successful.');
    } catch (error) {
      console.error('Newsletter subscribe error', error);
      setStatus('error');

      setMessage(
        getFallbackMessage('NEWSLETTER_SUBSCRIBE_ERROR', 'calm') ||
          'We could not complete that whisper. Please try again in a moment.'
      );
    }
  };

  return (
    <form className="newsletter-form" onSubmit={handleSubmit}>
      <div className="newsletter-fields">
        <label className="block mb-2 text-sm">
          Email address
          <input
            type="email"
            className="neurodiverse-input mt-1 w-full px-3 py-2 rounded-lg"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label className="block mb-2 text-sm">
          Frequency
          <select
            className="neurodiverse-input mt-1 w-full px-3 py-2 rounded-lg"
            value={frequency}
            onChange={e => setFrequency(e.target.value as any)}
          >
            <option value="seasonal">Seasonal calm (4 / year)</option>
            <option value="monthly">Monthly moon cycle (1 / month)</option>
            <option value="fortnightly">Fortnightly flow (2 / month)</option>
          </select>
        </label>
      </div>

      <button
        type="submit"
        className="ios-button bg-green-600 text-white px-6 py-3 rounded-lg mt-4"
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? 'Whispering…' : 'Subscribe'}
      </button>

      {message && (
        <p
          className={`mt-3 text-sm ${
            status === 'error' ? 'text-red-300' : 'text-emerald-300'
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
