// app/Hotels/booking/page.tsx
'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';

import VoiceStatus from '@/components/voice/VoiceStatus';
import HealMonitor from '@/components/He@l/HealMonitor';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';

import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import type { EmotionalState } from '@/types/emotional';
import { Whisper } from '@/lib/voice/whisper';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import { emotionalTruncate } from '@/utils/emotionalTruncate';

import './booking.css';

// -----------------------------------------------------------------------------
// Local constants & helpers
// -----------------------------------------------------------------------------

// Local cognitive cap (replacing missing MAX_COGNITIVE_LOAD export)
const COGNITIVE_LOAD_LIMIT = 100;

// Safe wrapper for Whisper
const whisperEvent = (event: string, tone?: string) => {
  try {
    (Whisper as unknown as (e: string, t?: string) => void)(event, tone);
  } catch {
    // UX sugar only – ignore failures
  }
};

// Local GentleStepper – mirrors other flows
type GentleStepperProps = {
  steps: string[];
  currentStep: number;
  onStepClick?: (index: number) => void;
};

const GentleStepper = ({
  steps,
  currentStep,
  onStepClick,
}: GentleStepperProps) => {
  return (
    <div className="gentle-stepper" aria-label="Booking steps">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        return (
          <button
            key={step}
            type="button"
            className={[
              'gentle-stepper-step',
              isCompleted ? 'completed' : '',
              isActive ? 'active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => {
              if (onStepClick) onStepClick(index);
            }}
          >
            <span className="gentle-stepper-dot" />
            <span className="gentle-stepper-label">{step}</span>
          </button>
        );
      })}
    </div>
  );
};

// -----------------------------------------------------------------------------
// Mock data – replace with real data service in production
// -----------------------------------------------------------------------------

const MOCK_HOTEL = {
  id: 'htl1',
  name: 'Serene Pines Retreat',
  location: 'Lake Tahoe, California',
  room: {
    id: 'room1',
    name: 'Forest View Sanctuary',
    description:
      'Peaceful room with forest views, soundproofing, and adjustable lighting',
    price: 189,
    resonance: 'calm',
  },
};

// Local booking type (avoids the dodgy import from '@/types/hotel.d')
type HotelBooking = {
  hotel: typeof MOCK_HOTEL;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestInfo: {
    name: string;
    email: string;
    phone: string;
  };
  specialRequests: string;
  paymentMethod: 'credit' | 'paypal';
  cardDetails: {
    number: string;
    name: string;
    expiry: string;
    cvv: string;
  };
  confirmation: {
    id: string;
    date: Date;
    amount: number;
    status: string;
  } | null;
};

// Cast UI components to any so we can use our props without fighting TS
const EmotionalCardAny = EmotionalCard as any;
const VoiceStatusAny = VoiceStatus as any;
const ResonanceIndicatorAny = ResonanceIndicator as any;

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

const HotelBookingPage = () => {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [resonance, setResonance] = useState<string>('calm');

  const [bookingData, setBookingData] = useState<HotelBooking>({
    hotel: MOCK_HOTEL,
    checkIn: '',
    checkOut: '',
    guests: 1,
    guestInfo: {
      name: '',
      email: '',
      phone: '',
    },
    specialRequests: '',
    paymentMethod: 'credit',
    cardDetails: {
      number: '',
      name: '',
      expiry: '',
      cvv: '',
    },
    confirmation: null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  const { currentLoad } = useCognitiveLoad();
  const { emotionalState, resonanceLevel, boost } = useEmotionalResonance();

  const healState: EmotionalState =
    (emotionalState && (emotionalState as EmotionalState)) || {
      intensity: 0.5,
      coherence: 0.6,
      trust: 0.7,
      stressLevel: 0.4,
      fatigueLevel: 0.3,
      overwhelmLevel: 0.3,
      moodLabel: 'booking',
      tags: ['booking', 'hotel', 'calm'],
    };

  // Wrap voice hook in any so we can support both old and new shapes
  const voice = useVoiceProcessing() as any;
  const isListening: boolean = voice.isListening ?? voice.isVoiceActive ?? false;
  const transcript: string = voice.transcript ?? voice.lastInput?.text ?? '';
  const startListening: () => void =
    voice.startListening ?? voice.startVoiceSession ?? (() => {});
  const stopListening: () => void =
    voice.stopListening ?? voice.cancelVoiceSession ?? (() => {});
  const voiceError: string | null =
    voice.error ?? voice.processingError ?? null;

  const BOOKING_STEPS = [
    { title: 'Dates & Guests', key: 'dates' },
    { title: 'Guest Information', key: 'guest' },
    { title: 'Special Requests', key: 'requests' },
    { title: 'Payment', key: 'payment' },
    { title: 'Confirmation', key: 'confirm' },
  ];

  // ---------------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------------

  useEffect(() => {
    // Apply dyslexia-friendly styles for this page
    applyDyslexiaStyles(true);

    // Load draft if exists
    const draft = localStorage.getItem('hotel-booking-draft');
    if (draft) {
      try {
        setBookingData(JSON.parse(draft));
        whisperEvent('draft_loaded', 'reassuring');
      } catch (e) {
        console.error('Failed to load draft', e);
      }
    }
  }, []);

  // Adaptive "last tuned" label using getNeurodiverseTimings
  const lastTunedDisplay = useMemo(() => {
    const emotionalStateForTiming: EmotionalState = healState;

    const timings = getNeurodiverseTimings(
      emotionalStateForTiming as any
    ) as any;

    const notificationMs = timings?.notificationMs ?? 2400;

    const seconds = Math.max(1, Math.round(notificationMs / 1000));
    const timePart = new Date().toLocaleTimeString();
    return `${timePart} · adaptive window ~${seconds}s`;
  }, [healState]);

  // Voice input handling
  useEffect(() => {
    if (!isListening && transcript) {
      handleVoiceCommand(transcript);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript, isListening]);

  // Emotional resonance monitoring
  useEffect(() => {
    let newResonance: string = 'calm';

    if (voiceError || currentLoad > COGNITIVE_LOAD_LIMIT * 0.7) {
      newResonance = 'stressed';
    } else if (step >= 3) {
      newResonance = 'engaged';
    }

    setResonance(newResonance);

    if (newResonance !== 'calm') {
      boost();
    }
  }, [step, voiceError, currentLoad, boost]);

  // ---------------------------------------------------------------------------
  // Voice commands
  // ---------------------------------------------------------------------------

  const handleVoiceCommand = (command: string) => {
    const normalizedCommand = command.toLowerCase();

    switch (true) {
      case /next step/.test(normalizedCommand):
        handleNextStep();
        break;

      case /previous step/.test(normalizedCommand):
        handlePrevStep();
        break;

      case /set check-in (.+)/.test(normalizedCommand): {
        // In production: parse natural language date
        setBookingData((prev) => ({
          ...prev,
          checkIn: new Date().toISOString().split('T')[0],
        }));
        break;
      }

      case /set check-out (.+)/.test(normalizedCommand): {
        setBookingData((prev) => ({
          ...prev,
          checkOut: new Date().toISOString().split('T')[0],
        }));
        break;
      }

      case /set guests (\d+)/.test(normalizedCommand): {
        const guests = parseInt(
          normalizedCommand.match(/set guests (\d+)/)![1],
          10
        );
        if (!isNaN(guests) && guests > 0 && guests <= 6) {
          setBookingData((prev) => ({ ...prev, guests }));
        }
        break;
      }

      case /set name (.+)/.test(normalizedCommand): {
        const name = normalizedCommand.match(/set name (.+)/)![1];
        setBookingData((prev) => ({
          ...prev,
          guestInfo: { ...prev.guestInfo, name },
        }));
        break;
      }

      case /set email (.+)/.test(normalizedCommand): {
        const email = normalizedCommand.match(/set email (.+)/)![1];
        setBookingData((prev) => ({
          ...prev,
          guestInfo: { ...prev.guestInfo, email },
        }));
        break;
      }

      case /save draft/.test(normalizedCommand):
        saveDraft();
        break;

      case /confirm booking/.test(normalizedCommand):
        handleSubmit();
        break;
    }
  };

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleNextStep = () => {
    if (validateStep()) {
      scrollToTop();
      setStep((prev) => Math.min(prev + 1, BOOKING_STEPS.length - 1));
      whisperEvent('step_advanced', 'gentle');
    }
  };

  const handlePrevStep = () => {
    scrollToTop();
    setStep((prev) => Math.max(prev - 1, 0));
    whisperEvent('step_returned', 'soft');
  };

  const scrollToTop = () => {
    if (formRef.current) {
      formRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    if (name.startsWith('guestInfo.')) {
      const field = name.split('.')[1];
      setBookingData((prev) => ({
        ...prev,
        guestInfo: { ...prev.guestInfo, [field]: value },
      }));
    } else if (name.startsWith('cardDetails.')) {
      const field = name.split('.')[1];
      setBookingData((prev) => ({
        ...prev,
        cardDetails: { ...prev.cardDetails, [field]: value },
      }));
    } else {
      setBookingData((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      if (!bookingData.checkIn) {
        newErrors.checkIn = 'Please select a check-in date';
      }

      if (!bookingData.checkOut) {
        newErrors.checkOut = 'Please select a check-out date';
      } else if (
        bookingData.checkIn &&
        new Date(bookingData.checkOut) <= new Date(bookingData.checkIn)
      ) {
        newErrors.checkOut = 'Check-out must be after check-in';
      }

      if (
        !bookingData.guests ||
        bookingData.guests < 1 ||
        bookingData.guests > 6
      ) {
        newErrors.guests = 'Please enter number of guests (1-6)';
      }
    }

    if (step === 1) {
      if (!bookingData.guestInfo.name?.trim()) {
        newErrors['guestInfo.name'] = 'Please enter your name';
      }

      if (!bookingData.guestInfo.email?.trim()) {
        newErrors['guestInfo.email'] = 'Please enter your email';
      } else if (!/\S+@\S+\.\S+/.test(bookingData.guestInfo.email)) {
        newErrors['guestInfo.email'] = 'Please enter a valid email';
      }
    }

    // Step 2: simple length check; Troll scan can be wired here later
    if (step === 2 && bookingData.specialRequests) {
      const truncated = emotionalTruncate(bookingData.specialRequests, {
        maxLength: 500,
      });

      if (truncated !== bookingData.specialRequests) {
        newErrors.specialRequests =
          'Request too long – please keep under 500 characters.';
      }
    }

    if (step === 3) {
      const number = bookingData.cardDetails.number.replace(/\s/g, '');

      if (!number || !/^\d{16}$/.test(number)) {
        newErrors['cardDetails.number'] = 'Please enter a valid card number';
      }

      if (!bookingData.cardDetails.name?.trim()) {
        newErrors['cardDetails.name'] = 'Please enter cardholder name';
      }

      if (
        !bookingData.cardDetails.expiry ||
        !/^\d{2}\/\d{2}$/.test(bookingData.cardDetails.expiry)
      ) {
        newErrors['cardDetails.expiry'] =
          'Please enter expiry in MM/YY format';
      }

      if (
        !bookingData.cardDetails.cvv ||
        !/^\d{3,4}$/.test(bookingData.cardDetails.cvv)
      ) {
        newErrors['cardDetails.cvv'] = 'Please enter valid CVV';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      whisperEvent('validation_error', 'gentle');
      return false;
    }

    return true;
  };

  const saveDraft = () => {
    localStorage.setItem('hotel-booking-draft', JSON.stringify(bookingData));
    setDraftSaved(true);
    whisperEvent('draft_saved', 'reassuring');

    setTimeout(() => {
      setDraftSaved(false);
    }, 3000);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsProcessing(true);

    try {
      // In production: API call to create booking
      // const confirmation = await bookingService.create(bookingData);

      localStorage.removeItem('hotel-booking-draft');

      setBookingData((prev) => ({
        ...prev,
        confirmation: {
          id: 'HTL-123456',
          date: new Date(),
          amount: bookingData.hotel.room.price * 3, // 3 nights placeholder
          status: 'confirmed',
        },
      }));

      setStep(4);
      whisperEvent('booking_confirmed', 'positive');
    } catch (error) {
      setErrors({
        general: 'Booking failed. Please try again.',
      });
      whisperEvent('booking_failed', 'reassuring');
    } finally {
      setIsProcessing(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Step content
  // ---------------------------------------------------------------------------

  const renderStepContent = () => {
    switch (step) {
      case 0: {
        // Dates & Guests
        return (
          <div className="booking-step">
            <h3 className="step-title">Your Sanctuary Dates</h3>
            <p className="step-guidance">
              When will you be staying and how many guests?
            </p>

            <div className="date-fields">
              <div className="form-group">
                <label htmlFor="checkIn" className="calm-label">
                  Check-In Date *
                </label>
                <input
                  type="date"
                  id="checkIn"
                  name="checkIn"
                  value={bookingData.checkIn}
                  onChange={handleInputChange}
                  className={`soft-input ${errors.checkIn ? 'error' : ''}`}
                  min={new Date().toISOString().split('T')[0]}
                  aria-describedby="checkIn-help"
                />
                {errors.checkIn && (
                  <div className="error-message">{errors.checkIn}</div>
                )}
                <small id="checkIn-help" className="gentle-note">
                  Arrival date
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="checkOut" className="calm-label">
                  Check-Out Date *
                </label>
                <input
                  type="date"
                  id="checkOut"
                  name="checkOut"
                  value={bookingData.checkOut}
                  onChange={handleInputChange}
                  className={`soft-input ${errors.checkOut ? 'error' : ''}`}
                  min={
                    bookingData.checkIn ||
                    new Date().toISOString().split('T')[0]
                  }
                  aria-describedby="checkOut-help"
                />
                {errors.checkOut && (
                  <div className="error-message">{errors.checkOut}</div>
                )}
                <small id="checkOut-help" className="gentle-note">
                  Departure date
                </small>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="guests" className="calm-label">
                Number of Guests *
              </label>
              <input
                type="number"
                id="guests"
                name="guests"
                value={bookingData.guests}
                onChange={handleInputChange}
                className={`soft-input ${errors.guests ? 'error' : ''}`}
                min={1}
                max={6}
                aria-describedby="guests-help"
              />
              {errors.guests && (
                <div className="error-message">{errors.guests}</div>
              )}
              <small id="guests-help" className="gentle-note">
                Including yourself (max 6)
              </small>
            </div>

            <p className="text-xs opacity-70 mt-2">
              Last tuned: {lastTunedDisplay}
            </p>
          </div>
        );
      }

      case 1: {
        // Guest Information
        return (
          <div className="booking-step">
            <h3 className="step-title">Your Comfort Details</h3>
            <p className="step-guidance">
              How should we address you during your stay?
            </p>

            <div className="form-group">
              <label htmlFor="guestInfo.name" className="calm-label">
                Full Name *
              </label>
              <input
                type="text"
                id="guestInfo.name"
                name="guestInfo.name"
                value={bookingData.guestInfo.name}
                onChange={handleInputChange}
                className={`soft-input ${
                  errors['guestInfo.name'] ? 'error' : ''
                }`}
                placeholder="As it appears on ID"
                aria-describedby="name-help"
              />
              {errors['guestInfo.name'] && (
                <div className="error-message">
                  {errors['guestInfo.name']}
                </div>
              )}
              <small id="name-help" className="gentle-note">
                We'll use this for your reservation
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="guestInfo.email" className="calm-label">
                Email Address *
              </label>
              <input
                type="email"
                id="guestInfo.email"
                name="guestInfo.email"
                value={bookingData.guestInfo.email}
                onChange={handleInputChange}
                className={`soft-input ${
                  errors['guestInfo.email'] ? 'error' : ''
                }`}
                placeholder="your@email.com"
                aria-describedby="email-help"
              />
              {errors['guestInfo.email'] && (
                <div className="error-message">
                  {errors['guestInfo.email']}
                </div>
              )}
              <small id="email-help" className="gentle-note">
                For booking confirmation
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="guestInfo.phone" className="calm-label">
                Phone Number
              </label>
              <input
                type="tel"
                id="guestInfo.phone"
                name="guestInfo.phone"
                value={bookingData.guestInfo.phone}
                onChange={handleInputChange}
                className="soft-input"
                placeholder="Optional, for special requests"
              />
            </div>
          </div>
        );
      }

      case 2: {
        // Special Requests
        return (
          <div className="booking-step">
            <h3 className="step-title">Sensory Comfort Requests</h3>
            <p className="step-guidance">
              How can we make your stay more comfortable?
            </p>

            <div className="form-group">
              <label htmlFor="specialRequests" className="calm-label">
                Special Requests
              </label>
              <textarea
                id="specialRequests"
                name="specialRequests"
                value={bookingData.specialRequests}
                onChange={handleInputChange}
                className={`soft-textarea ${
                  errors.specialRequests ? 'error' : ''
                }`}
                placeholder="Sensory preferences, accessibility needs, room location requests..."
                rows={4}
                maxLength={500}
                aria-describedby="requests-help"
              />
              {errors.specialRequests && (
                <div className="error-message">
                  {errors.specialRequests}
                </div>
              )}
              <small id="requests-help" className="gentle-note">
                We'll do our best to accommodate your needs
              </small>
            </div>

            <div className="sensory-suggestions">
              <h4>Common Sensory Requests:</h4>
              <ul className="calm-list">
                <li>Quiet room location</li>
                <li>Blackout curtains</li>
                <li>Weighted blanket</li>
                <li>Remove scented products</li>
                <li>Specific bedding textures</li>
                <li>Visual schedule assistance</li>
              </ul>
            </div>
          </div>
        );
      }

      case 3: {
        // Payment
        return (
          <div className="booking-step">
            <h3 className="step-title">Secure Payment</h3>
            <p className="step-guidance">
              Complete your sanctuary reservation
            </p>

            <div className="payment-summary">
              <div className="summary-item">
                <span className="summary-label">Hotel:</span>
                <span className="summary-value">{bookingData.hotel.name}</span>
              </div>

              <div className="summary-item">
                <span className="summary-label">Room:</span>
                <span className="summary-value">
                  {bookingData.hotel.room.name}
                </span>
              </div>

              <div className="summary-item">
                <span className="summary-label">Duration:</span>
                <span className="summary-value">
                  {bookingData.checkIn
                    ? new Date(bookingData.checkIn).toLocaleDateString()
                    : '--'}{' '}
                  to{' '}
                  {bookingData.checkOut
                    ? new Date(bookingData.checkOut).toLocaleDateString()
                    : '--'}
                </span>
              </div>

              <div className="summary-item">
                <span className="summary-label">Guests:</span>
                <span className="summary-value">{bookingData.guests}</span>
              </div>

              <div className="summary-item total">
                <span className="summary-label">Total:</span>
                <span className="summary-value">
                  $
                  {bookingData.hotel.room.price *
                    bookingData.guests *
                    3}
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="calm-label">Payment Method *</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="credit"
                    checked={bookingData.paymentMethod === 'credit'}
                    onChange={handleInputChange}
                  />
                  Credit/Debit Card
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paypal"
                    checked={bookingData.paymentMethod === 'paypal'}
                    onChange={handleInputChange}
                  />
                  PayPal
                </label>
              </div>
            </div>

            {bookingData.paymentMethod === 'credit' && (
              <div className="card-details">
                <div className="form-group">
                  <label
                    htmlFor="cardDetails.number"
                    className="calm-label"
                  >
                    Card Number *
                  </label>
                  <input
                    type="text"
                    id="cardDetails.number"
                    name="cardDetails.number"
                    value={bookingData.cardDetails.number}
                    onChange={handleInputChange}
                    className={`soft-input ${
                      errors['cardDetails.number'] ? 'error' : ''
                    }`}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                  />
                  {errors['cardDetails.number'] && (
                    <div className="error-message">
                      {errors['cardDetails.number']}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label
                    htmlFor="cardDetails.name"
                    className="calm-label"
                  >
                    Cardholder Name *
                  </label>
                  <input
                    type="text"
                    id="cardDetails.name"
                    name="cardDetails.name"
                    value={bookingData.cardDetails.name}
                    onChange={handleInputChange}
                    className={`soft-input ${
                      errors['cardDetails.name'] ? 'error' : ''
                    }`}
                    placeholder="As it appears on card"
                  />
                  {errors['cardDetails.name'] && (
                    <div className="error-message">
                      {errors['cardDetails.name']}
                    </div>
                  )}
                </div>

                <div className="card-row">
                  <div className="form-group">
                    <label
                      htmlFor="cardDetails.expiry"
                      className="calm-label"
                    >
                      Expiry Date *
                    </label>
                    <input
                      type="text"
                      id="cardDetails.expiry"
                      name="cardDetails.expiry"
                      value={bookingData.cardDetails.expiry}
                      onChange={handleInputChange}
                      className={`soft-input ${
                        errors['cardDetails.expiry'] ? 'error' : ''
                      }`}
                      placeholder="MM/YY"
                      maxLength={5}
                    />
                    {errors['cardDetails.expiry'] && (
                      <div className="error-message">
                        {errors['cardDetails.expiry']}
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label
                      htmlFor="cardDetails.cvv"
                      className="calm-label"
                    >
                      CVV *
                    </label>
                    <input
                      type="text"
                      id="cardDetails.cvv"
                      name="cardDetails.cvv"
                      value={bookingData.cardDetails.cvv}
                      onChange={handleInputChange}
                      className={`soft-input ${
                        errors['cardDetails.cvv'] ? 'error' : ''
                      }`}
                      placeholder="123"
                      maxLength={4}
                    />
                    {errors['cardDetails.cvv'] && (
                      <div className="error-message">
                        {errors['cardDetails.cvv']}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {bookingData.paymentMethod === 'paypal' && (
              <div className="paypal-option">
                <p>
                  You&apos;ll be redirected to PayPal to complete your
                  payment
                </p>
                <button className="paypal-button">
                  Pay with PayPal
                </button>
              </div>
            )}
          </div>
        );
      }

      case 4: {
        // Confirmation
        return (
          <div className="booking-step">
            {bookingData.confirmation ? (
              <EmotionalCardAny
                state="calm"
                className="confirmation-card"
                title="Sanctuary Reserved"
                content=""
              >
                <div className="confirmation-header">
                  <h3 className="step-title">Sanctuary Reserved</h3>
                  <p className="resonance-badge">
                    {bookingData.hotel.room.resonance}
                  </p>
                </div>

                <div className="confirmation-icon">✓</div>

                <p className="confirmation-message">
                  Your peaceful retreat at {bookingData.hotel.name} is
                  confirmed
                </p>

                <div className="confirmation-details">
                  <div className="detail-item">
                    <span className="detail-label">
                      Confirmation #:
                    </span>
                    <span className="detail-value">
                      {bookingData.confirmation.id}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Dates:</span>
                    <span className="detail-value">
                      {new Date(
                        bookingData.checkIn
                      ).toLocaleDateString()}{' '}
                      -{' '}
                      {new Date(
                        bookingData.checkOut
                      ).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Room:</span>
                    <span className="detail-value">
                      {bookingData.hotel.room.name}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Guests:</span>
                    <span className="detail-value">
                      {bookingData.guests}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Total:</span>
                    <span className="detail-value">
                      ${bookingData.confirmation.amount}
                    </span>
                  </div>
                </div>

                <div className="confirmation-actions">
                  <button
                    className="secondary-button"
                    onClick={() =>
                      router.push('/Profile/bookings')
                    }
                  >
                    View Bookings
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => router.push('/')}
                  >
                    Return Home
                  </button>
                </div>
              </EmotionalCardAny>
            ) : (
              <div className="processing-container">
                <DogsBodLoader />
                <h3 className="step-title">
                  Securing Your Sanctuary
                </h3>
                <p className="step-guidance">
                  Your peaceful retreat is being reserved...
                </p>
              </div>
            )}
          </div>
        );
      }

      default:
        return null;
    }
  };

  // ---------------------------------------------------------------------------
  // Cognitive overload guard
  // ---------------------------------------------------------------------------

  if (currentLoad > COGNITIVE_LOAD_LIMIT) {
    return (
      <div className="calm-overlay">
        <EmotionalCardAny
          state="protected"
          title="Mindful Pause"
          content=""
          className="error-card"
        >
          <h2>
            <GentleTitle>Mindful Pause</GentleTitle>
          </h2>
          <p>Let&apos;s gently pause the booking process.</p>
          <DogsBodLoader />
          <button
            className="soft-resume"
            onClick={() => window.location.reload()}
          >
            Continue when ready
          </button>
        </EmotionalCardAny>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="hotel-booking-container">
      <HealMonitor emotionalState={healState} />

      <div className="voice-control-bar">
        <VoiceStatusAny
          isListening={isListening}
          onStart={startListening}
          onStop={stopListening}
          resonance={resonance}
        />
        <ResonanceIndicatorAny state={emotionalState} />
      </div>

      <CalmSection title="Reserve Your Sanctuary">
        <div className="booking-header">
          <GentleTitle>Reserve Your Sanctuary</GentleTitle>
          <p className="booking-subtitle">
            Secure your peaceful stay at {bookingData.hotel.name}
          </p>
        </div>

        <div className="room-summary">
          <div className="room-name">
            {bookingData.hotel.room.name}
          </div>
          <div className="room-price">
            ${bookingData.hotel.room.price}{' '}
            <span className="price-unit">/ night</span>
          </div>
          <div className="room-resonance">
            {bookingData.hotel.room.resonance}
          </div>
        </div>

        <GentleStepper
          steps={BOOKING_STEPS.map((s) => s.title)}
          currentStep={step}
        />
      </CalmSection>

      <div ref={formRef} className="booking-content">
        {renderStepContent()}

        {errors.general && step < 4 && (
          <EmotionalCardAny
            state="stressed"
            title="Booking Error"
            content=""
            className="error-card"
          >
            {errors.general}
          </EmotionalCardAny>
        )}
      </div>

      {step < 4 && (
        <CalmSection title="Booking Actions">
          <div className="booking-actions">
            <div className="action-group">
              <button
                className="secondary-button"
                onClick={saveDraft}
                disabled={draftSaved}
              >
                {draftSaved ? 'Draft Saved!' : 'Save Draft'}
              </button>

              {step > 0 && (
                <button
                  className="secondary-button"
                  onClick={handlePrevStep}
                >
                  Back
                </button>
              )}
            </div>

            <div className="action-group">
              <button
                className="primary-button"
                onClick={step === 3 ? handleSubmit : handleNextStep}
                disabled={isProcessing}
              >
                {step === 3
                  ? isProcessing
                    ? 'Securing Sanctuary...'
                    : 'Complete Reservation'
                  : 'Continue'}
              </button>
            </div>
          </div>

          <div className="booking-assurance">
            <p>
              <strong>Gentle Assurance:</strong> Your information is
              secure. You can pause and return anytime. We prioritize
              your comfort and privacy.
            </p>
            <p className="text-xs opacity-70 mt-2">
              Last tuned: {lastTunedDisplay}
            </p>
          </div>
        </CalmSection>
      )}
    </div>
  );
};

export default HotelBookingPage;
