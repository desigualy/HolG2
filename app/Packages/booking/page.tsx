// app/Packages/booking/page.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

// Updated hooks / imports
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { useVoiceNavigation } from '@/hooks/accessibility/useVoiceNav';

// UI + components (direct imports, all default)
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import DogsBodLoader from '@/components/DogsBod/DogsBodLoader';
import HealMonitor from '@/components/He@l/HealMonitor';
import VoiceStatus from '@/components/voice/VoiceStatus';
import BookingForm from '@/components/packages/booking';
import BookingConfirmation from '@/components/packages/booking/BookingConfirmation';
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';

// -----------------------------------------------------------------------------
// Local palette helper (replaces resonancePalette import)
// -----------------------------------------------------------------------------
function buildPalette(resonance: number) {
  const clamped = Math.max(0, Math.min(100, resonance));
  const t = clamped / 100;

  const background = `hsl(${220 - 10 * t}, 40%, ${10 + 8 * t}%)`;
  const text = '#e5e7eb';
  const primary = `hsl(${40 + 10 * t}, 85%, ${60 - 5 * t}%)`;

  return { background, text, primary };
}

// Loosen component typing at the boundary
const EmotionalCardAny = EmotionalCard as any;
const BookingFormAny = BookingForm as any;
const BookingConfirmationAny = BookingConfirmation as any;

export default function PackageBookingPage() {
  const router = useRouter();

  const [step, setStep] = useState<'details' | 'payment' | 'confirmation'>(
    'details'
  );
  const [bookingData, setBookingData] = useState<any>(null);
  const [packageData, setPackageData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Emotional resonance context (unified via cast)
  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional?.resonanceLevel ?? 60;
  const currentTone: string = emotional?.currentTone ?? 'calm';
  const setResonance: (level: number) => void =
    emotional?.setResonance ?? (() => {});

  // Accessibility / cognitive + voice
  const cognitive = useCognitiveLoad() as any;
  const cognitiveLoad: number =
    cognitive?.cognitiveLoad ?? cognitive?.level ?? 50;

  const voiceNav = useVoiceNavigation() as any;
  const isVoiceActive: boolean = !!voiceNav?.isVoiceActive;

  // Palette + font scaling
  const palette = buildPalette(resonanceLevel);
  const fontScale = cognitiveLoad > 60 ? 1.1 : 1.0;

  // Initialise – apply dyslexia styles and drop broken session memory
  useEffect(() => {
    applyDyslexiaStyles(true);
    setLoading(false);
  }, []);

  // Handle package selection from URL query
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const packageId = urlParams.get('packageId');

    if (packageId && !packageData) {
      fetchPackage(packageId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packageData]);

  const fetchPackage = async (packageId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/packages/${packageId}`);

      if (!response.ok) throw new Error('Package not found');

      const data: any = await response.json();
      setPackageData(data);

      // Initialize booking data
      const newBookingData = {
        package: data,
        travelers: 1,
        step: 'details',
      };
      setBookingData(newBookingData);

      setError(null);
    } catch (err) {
      setError('Could not load sanctuary details');
      console.error('Package fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSubmit = async (formData: any) => {
    try {
      setLoading(true);

      const updatedData = {
        ...bookingData,
        ...formData,
        step: 'payment',
      };
      setBookingData(updatedData);

      setStep('payment');
      setLoading(false);
    } catch (err) {
      setError('Failed to save traveler details');
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (paymentData: any) => {
    try {
      setLoading(true);

      const totalTravelers = bookingData?.travelers || 1;
      const totalPrice =
        (packageData?.price?.amount ?? 0) * Number(totalTravelers);

      const bookingPayload = {
        ...bookingData,
        payment: paymentData,
        totalPrice,
      };

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload),
      });

      if (!response.ok) throw new Error('Booking failed');

      const result = await response.json();

      const confirmedData = {
        ...bookingPayload,
        confirmation: result.confirmation,
        step: 'confirmation',
      };
      setBookingData(confirmedData);

      setStep('confirmation');
      setResonance(0.9); // success resonance
      setLoading(false);
    } catch (err) {
      setError('Failed to secure your sanctuary');
      setResonance(0.2); // failure resonance
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setStep('details');
    setError(null);
    setBookingData((prev: any) =>
      prev
        ? {
            ...prev,
            step: 'details',
          }
        : null
    );
  };

  return (
    <div
      className="min-h-screen p-4 transition-all duration-700"
      style={{
        backgroundColor: palette.background,
        color: palette.text,
        fontSize: `${fontScale}rem`,
        lineHeight: cognitiveLoad > 60 ? '2.2' : '1.8',
      }}
    >
      {/* HealMonitor currently typed without a resonance prop */}
      <HealMonitor />
      <CaptainFailSafe />
      <VoiceStatus />

      <div className="max-w-4xl mx-auto">
        <GentleTitle className="mb-6 pt-4">
          Sanctuary Booking
        </GentleTitle>

        {loading ? (
          <CalmSection title="Preparing Sanctuary">
            <div className="p-8 text-center">
              <DogsBodLoader />
              <p className="mt-4">Preparing your sanctuary journey...</p>
            </div>
          </CalmSection>
        ) : error ? (
          <CalmSection title="Sanctuary Protection">
            <div className="p-8 text-center space-y-4">
              <p>{error}</p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  className="px-4 py-2 rounded-lg"
                  style={{
                    backgroundColor: palette.primary,
                    color: palette.background,
                  }}
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
                <button
                  className="px-4 py-2 rounded-lg border"
                  style={{ borderColor: palette.primary }}
                  onClick={() => router.push('/')}
                >
                  Return Home
                </button>
              </div>
            </div>
          </CalmSection>
        ) : step === 'confirmation' && bookingData?.confirmation ? (
          <BookingConfirmationAny
            bookingData={bookingData}
            palette={palette}
            resonanceLevel={resonanceLevel}
            onNewBooking={() => {
              handleRestart();
              router.push('/Packages');
            }}
          />
        ) : packageData ? (
          <div className="space-y-6">
            <EmotionalCardAny tone="calm">
              <div className="flex items-start">
                <div className="flex-1">
                  <h2 className="text-xl font-calm">
                    {packageData.destination}
                  </h2>
                  <p className="opacity-80 text-sm mt-1">
                    {packageData.tags?.join(' • ')}
                  </p>
                </div>
                <div
                  className="text-right px-3 py-1 rounded-lg"
                  style={{ backgroundColor: `${palette.primary}20` }}
                >
                  <div className="text-lg" style={{ color: palette.primary }}>
                    {packageData.price.currency}{' '}
                    {packageData.price.amount.toLocaleString()}
                  </div>
                  <div className="text-xs">per traveler</div>
                </div>
              </div>
            </EmotionalCardAny>

            {step === 'details' && (
              <BookingFormAny
                packageData={packageData}
                initialData={bookingData}
                onSubmit={handleBookingSubmit}
                palette={palette}
                resonanceLevel={resonanceLevel}
                isVoiceActive={isVoiceActive}
              />
            )}

            {step === 'payment' && bookingData && (
              <PaymentForm
                packageData={packageData}
                bookingData={bookingData}
                onSubmit={handlePaymentSubmit}
                onBack={() => setStep('details')}
                palette={palette}
                resonanceLevel={resonanceLevel}
                isVoiceActive={isVoiceActive}
              />
            )}
          </div>
        ) : (
          <CalmSection title="Select a Sanctuary">
            <div className="p-8 text-center">
              <h2 className="text-xl mb-4">Select a Sanctuary</h2>
              <p className="mb-6">
                Please choose a travel sanctuary to begin your journey.
              </p>
              <button
                className="px-6 py-3 rounded-lg font-medium"
                style={{
                  backgroundColor: palette.primary,
                  color: palette.background,
                }}
                onClick={() => router.push('/Packages')}
              >
                Browse Sanctuaries
              </button>
            </div>
          </CalmSection>
        )}

        <div className="text-center text-sm mt-12 pb-8 opacity-75">
          <p>HolidayGo Sanctuary System v2.4</p>
          <p>Resonance Level: {resonanceLevel.toFixed(1)}</p>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Payment Form Component
// -----------------------------------------------------------------------------
const PaymentForm = ({
  packageData,
  bookingData,
  onSubmit,
  onBack,
  palette,
  resonanceLevel,
  isVoiceActive,
}: any) => {
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const perTraveller = packageData?.price?.amount ?? 0;
  const totalTravelers = bookingData?.travelers ?? 1;
  const totalPrice = perTraveller * totalTravelers;

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!paymentData.cardNumber.match(/^\d{16}$/)) {
      newErrors.cardNumber = 'Enter a valid 16-digit card';
    }

    if (!paymentData.expiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
      newErrors.expiry = 'Enter as MM/YY';
    }

    if (!paymentData.cvv.match(/^\d{3,4}$/)) {
      newErrors.cvv = 'Enter 3 or 4 digits';
    }

    if (!paymentData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      onSubmit(paymentData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <EmotionalCardAny tone="calm">
        <h2 className="text-xl font-calm mb-4">Sanctuary Protection</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card number */}
          <div>
            <label className="block mb-2 font-medium">Card Number</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={paymentData.cardNumber}
              onChange={(e) =>
                setPaymentData({
                  ...paymentData,
                  cardNumber: e.target.value.replace(/\s/g, ''),
                })
              }
              className={`w-full p-3 rounded-lg border ${
                errors.cardNumber ? 'border-rose-400' : 'border-gray-300'
              }`}
              style={{
                backgroundColor: '#020617',
                borderColor: errors.cardNumber ? palette.primary : undefined,
              }}
              aria-invalid={!!errors.cardNumber}
              aria-describedby={
                errors.cardNumber ? 'cardNumber-error' : undefined
              }
            />
            {errors.cardNumber && (
              <p
                className="mt-1 text-sm"
                id="cardNumber-error"
                style={{ color: palette.primary }}
              >
                {errors.cardNumber}
              </p>
            )}
          </div>

          {/* Name on card */}
          <div>
            <label className="block mb-2 font-medium">Name on Card</label>
            <input
              type="text"
              placeholder="Full Name"
              value={paymentData.name}
              onChange={(e) =>
                setPaymentData({ ...paymentData, name: e.target.value })
              }
              className={`w-full p-3 rounded-lg border ${
                errors.name ? 'border-rose-400' : 'border-gray-300'
              }`}
              style={{
                backgroundColor: '#020617',
                borderColor: errors.name ? palette.primary : undefined,
              }}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <p
                className="mt-1 text-sm"
                id="name-error"
                style={{ color: palette.primary }}
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Expiry */}
          <div>
            <label className="block mb-2 font-medium">Expiry Date</label>
            <input
              type="text"
              placeholder="MM/YY"
              value={paymentData.expiry}
              onChange={(e) => {
                let value = e.target.value;
                if (value.length === 2 && !value.includes('/')) {
                  value = value + '/';
                }
                setPaymentData({ ...paymentData, expiry: value });
              }}
              className={`w-full p-3 rounded-lg border ${
                errors.expiry ? 'border-rose-400' : 'border-gray-300'
              }`}
              style={{
                backgroundColor: '#020617',
                borderColor: errors.expiry ? palette.primary : undefined,
              }}
              aria-invalid={!!errors.expiry}
              aria-describedby={errors.expiry ? 'expiry-error' : undefined}
            />
            {errors.expiry && (
              <p
                className="mt-1 text-sm"
                id="expiry-error"
                style={{ color: palette.primary }}
              >
                {errors.expiry}
              </p>
            )}
          </div>

          {/* CVV */}
          <div>
            <label className="block mb-2 font-medium">CVV</label>
            <input
              type="text"
              placeholder="123"
              value={paymentData.cvv}
              onChange={(e) =>
                setPaymentData({ ...paymentData, cvv: e.target.value })
              }
              className={`w-full p-3 rounded-lg border ${
                errors.cvv ? 'border-rose-400' : 'border-gray-300'
              }`}
              style={{
                backgroundColor: '#020617',
                borderColor: errors.cvv ? palette.primary : undefined,
              }}
              aria-invalid={!!errors.cvv}
              aria-describedby={errors.cvv ? 'cvv-error' : undefined}
            />
            {errors.cvv && (
              <p
                className="mt-1 text-sm"
                id="cvv-error"
                style={{ color: palette.primary }}
              >
                {errors.cvv}
              </p>
            )}
          </div>
        </div>
      </EmotionalCardAny>

      <EmotionalCardAny tone="calm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">Journey Summary</h3>
          <div className="text-lg" style={{ color: palette.primary }}>
            {packageData.price.currency} {totalPrice.toLocaleString()}
          </div>
        </div>

        <div className="text-sm space-y-2">
          <div className="flex justify-between">
            <span>{packageData.destination}</span>
            <span>
              {packageData.price.currency}{' '}
              {packageData.price.amount.toLocaleString()} × {totalTravelers}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Sanctuary Protection</span>
            <span>Included</span>
          </div>
          <div className="flex justify-between border-t pt-2 mt-2">
            <span>Total</span>
            <span className="font-medium">
              {packageData.price.currency} {totalPrice.toLocaleString()}
            </span>
          </div>
        </div>
      </EmotionalCardAny>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-3 rounded-lg border font-medium"
          style={{
            borderColor: palette.primary,
            color: palette.primary,
          }}
        >
          Back to Details
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-5 py-3 rounded-lg font-medium flex-1 min-w-[200px]"
          style={{
            backgroundColor: palette.primary,
            color: palette.background,
            opacity: isSubmitting ? 0.7 : 1,
          }}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Securing Sanctuary...' : 'Confirm Protection'}
        </button>
      </div>
    </form>
  );
};
