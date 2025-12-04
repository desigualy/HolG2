'use client';
// app/Register/page.tsx

import {
  useState,
  useRef,
  type FormEvent,
  type ChangeEvent,
} from 'react';
import { useRouter } from 'next/navigation';

import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/CalmSection';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';

import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

// Relax DogsBodLoader typing so we can pass message/emotionalState without TS complaints
const DogsBodLoaderAny = DogsBodLoader as any;

export default function RegisterPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  // Emotional and cognitive state – use only supported fields
  const { resonanceLevel } = useEmotionalResonance();
  const { currentLoad } = useCognitiveLoad();
  const cognitiveLoad = currentLoad;

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    emotionalPreference: 'calm' as 'calm' | 'balanced' | 'adventurous',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Please enter your email';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email address is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Please create a password';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.emotionalPreference) {
      newErrors.emotionalPreference = 'Please select your journey style';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Soft registration:
   * - Persist minimal profile locally
   * - Can be swapped to real backend when ready without changing UI contract
   */
  const performSoftRegistration = async () => {
    try {
      if (typeof window !== 'undefined') {
        const payload = {
          email: formData.email,
          emotionalPreference: formData.emotionalPreference,
          createdAt: new Date().toISOString(),
          resonanceLevel: typeof resonanceLevel === 'number' ? resonanceLevel : null,
          cognitiveLoad: typeof cognitiveLoad === 'number' ? cognitiveLoad : null,
        };

        window.localStorage.setItem(
          'holidaygo2-soft-registration',
          JSON.stringify(payload),
        );
      }
    } catch (error) {
      // Non-fatal: registration intent persistence is a best-effort enhancement
      console.warn('Soft registration persistence failed', error);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    try {
      // Gentle delay instead of neurodiverseTime() (which no longer matches exports)
      await new Promise((resolve) => setTimeout(resolve, 1200));

      // Soft registration: store intent locally and move into onboarding.
      // When the real auth backend is ready, swap `performSoftRegistration`
      // for a true registration call – the UI contract stays the same.
      await performSoftRegistration();

      router.push('/onboarding?welcome=true');
    } catch (error) {
      setSubmitError('Registration failed. Please try again gently.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const isHighLoad =
    typeof cognitiveLoad === 'number' && cognitiveLoad > 0.7;

  return (
    <CalmSection
      title="Create your HolidayGo2 journey profile"
      description="We’ll keep this short, gentle, and emotionally aware. No dark patterns, no surprise commitments."
    >
      <div className="max-w-xl mx-auto space-y-6">
        <EmotionalCard>
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <GentleTitle level={2}>Emotional safety first</GentleTitle>
              <p className="text-sm text-resonance-600 mt-1">
                Your account will be wired to your emotional preferences from
                the start. We&apos;ll never punish you for needing to slow
                down.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <ResonanceIndicator size="small" showValue />
              <span className="text-xs text-resonance-500">
                Load:{' '}
                <span className="font-medium">
                  {isHighLoad ? 'high' : 'comfortable'}
                </span>
              </span>
            </div>
          </div>
          <DogsBodLoaderAny
            message="DogsBod-i is watching for overload and bad patterns during signup."
            emotionalState={isHighLoad ? 'overloaded' : 'calm'}
          />
        </EmotionalCard>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-6 bg-white rounded-2xl shadow-sm border border-calm-200 px-4 py-6 md:px-6 md:py-8"
        >
          <div className="text-center mb-2">
            <GentleTitle level={1}>Create Your Journey Profile</GentleTitle>
            <p className="text-resonance-600 mt-2 text-sm">
              We&apos;ll gently guide you through the registration – no rush,
              no pressure.
            </p>
          </div>

          {submitError && (
            <div className="rounded-lg border border-compassion-300 bg-compassion-50 px-3 py-2 text-sm text-compassion-800">
              {submitError}
            </div>
          )}

          {/* Email */}
          <div className="space-y-1">
            <label
              htmlFor="email"
              className="block text-resonance-700 mb-1 font-gentle"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-3 border border-calm-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all"
              aria-describedby={errors.email ? 'email-error' : undefined}
              disabled={isSubmitting}
              autoComplete="email"
            />
            {errors.email && (
              <p
                id="email-error"
                className="text-compassion-500 mt-1 text-sm"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label
              htmlFor="password"
              className="block text-resonance-700 mb-1 font-gentle"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full p-3 border border-calm-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all"
              aria-describedby={errors.password ? 'password-error' : undefined}
              disabled={isSubmitting}
              autoComplete="new-password"
            />
            {errors.password && (
              <p
                id="password-error"
                className="text-compassion-500 mt-1 text-sm"
              >
                {errors.password}
              </p>
            )}
            <p className="text-xs text-resonance-500 mt-1">
              Minimum 8 characters. We&apos;ll never nag you with dark-pattern
              warnings.
            </p>
          </div>

          {/* Confirm password */}
          <div className="space-y-1">
            <label
              htmlFor="confirmPassword"
              className="block text-resonance-700 mb-1 font-gentle"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full p-3 border border-calm-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all"
              aria-describedby={
                errors.confirmPassword ? 'confirm-error' : undefined
              }
              disabled={isSubmitting}
              autoComplete="new-password"
            />
            {errors.confirmPassword && (
              <p
                id="confirm-error"
                className="text-compassion-500 mt-1 text-sm"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Emotional Preference */}
          <div className="space-y-1">
            <label
              htmlFor="emotionalPreference"
              className="block text-resonance-700 mb-1 font-gentle"
            >
              Journey style preference
            </label>
            <select
              id="emotionalPreference"
              name="emotionalPreference"
              value={formData.emotionalPreference}
              onChange={handleChange}
              className="w-full p-3 border border-calm-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-resonance-300 focus:border-transparent transition-all bg-white"
              disabled={isSubmitting}
            >
              <option value="calm">Gentle and calm</option>
              <option value="balanced">Balanced experience</option>
              <option value="adventurous">Adventurous spirit</option>
            </select>
            {errors.emotionalPreference && (
              <p className="text-compassion-500 mt-1 text-sm">
                {errors.emotionalPreference}
              </p>
            )}
            <p className="text-resonance-500 text-sm mt-1">
              We&apos;ll tailor suggestions to your comfort level.
            </p>
          </div>

          {/* Submit */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium bg-resonance-600 text-white hover:bg-resonance-700 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-resonance-400"
            >
              {isSubmitting ? 'Creating your profile…' : 'Create profile'}
            </button>
            <p className="text-center text-sm text-resonance-600">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => router.push('/Login')}
                className="text-resonance-700 hover:text-resonance-900 underline underline-offset-2 focus:outline-none focus:ring-1 focus:ring-resonance-300 rounded"
              >
                Sign in gently
              </button>
            </p>
          </div>
        </form>
      </div>
    </CalmSection>
  );
}
