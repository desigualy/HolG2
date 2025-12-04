'use client';
// app/Flights/booking/page.tsx

import { useCallback, useMemo, useState } from 'react';
import CalmSection from '@/components/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import HealMonitor from '@/components/He@l/HealMonitor';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import VoiceStatus from '@/components/voice/VoiceStatus';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import CartElle from '@/components/agents/CartElle';
import { Loader2 } from 'lucide-react';

type Step = 'details' | 'extras' | 'payment' | 'review' | 'complete';

interface PassengerDetails {
  fullName: string;
  email: string;
  mobilityNeeds: string;
}

interface FlightDetails {
  origin: string;
  destination: string;
  date: string;
  timeOfDay: 'any' | 'morning' | 'afternoon' | 'evening';
}

interface Extras {
  luggage: boolean;
  seatChoice: boolean;
  quietSeat: boolean;
  assistance: boolean;
  notes: string;
}

interface PaymentDetails {
  cardNumber: string;
  expiry: string;
  cvc: string;
  billingZip: string;
}

export default function FlightBookingPage() {
  const [step, setStep] = useState<Step>('details');
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const [passenger, setPassenger] = useState<PassengerDetails>({
    fullName: '',
    email: '',
    mobilityNeeds: '',
  });

  const [flight, setFlight] = useState<FlightDetails>({
    origin: '',
    destination: '',
    date: '',
    timeOfDay: 'any',
  });

  const [extras, setExtras] = useState<Extras>({
    luggage: false,
    seatChoice: true,
    quietSeat: true,
    assistance: false,
    notes: '',
  });

  const [payment, setPayment] = useState<PaymentDetails>({
    cardNumber: '',
    expiry: '',
    cvc: '',
    billingZip: '',
  });

  const {
    transcript,
    isListening,
    lastIntent,
    startListening,
    stopListening,
  } = useVoiceProcessing({
    domain: 'booking',
    onIntent: (intent) => {
      if (!intent) return;
      if (intent.type === 'set-route' && intent.value) {
        const [o, d] = intent.value.split(' to ');
        if (o && d) {
          setFlight((prev) => ({ ...prev, origin: o.trim(), destination: d.trim() }));
        }
      }
      if (intent.type === 'set-date' && intent.value) {
        setFlight((prev) => ({ ...prev, date: intent.value }));
      }
      if (intent.type === 'set-time-of-day' && intent.value) {
        const v = intent.value.toLowerCase();
        if (
          v === 'any' ||
          v === 'morning' ||
          v === 'afternoon' ||
          v === 'evening'
        ) {
          setFlight((prev) => ({ ...prev, timeOfDay: v as FlightDetails['timeOfDay'] }));
        }
      }
      if (intent.type === 'next-step') {
        goNext();
      }
      if (intent.type === 'previous-step') {
        goBack();
      }
    },
  });

  const canProceedDetails =
    passenger.fullName.trim() &&
    passenger.email.trim() &&
    flight.origin.trim() &&
    flight.destination.trim() &&
    flight.date.trim();

  const canProceedPayment =
    payment.cardNumber.replace(/\s+/g, '').length >= 12 &&
    payment.expiry.trim().length >= 4 &&
    payment.cvc.trim().length >= 3;

  const resonanceLevel: 'steady' | 'uncertain' | 'hesitant' | 'ready' =
    step === 'complete'
      ? 'ready'
      : step === 'payment' && !canProceedPayment
      ? 'hesitant'
      : step === 'details' && !canProceedDetails
      ? 'uncertain'
      : 'steady';

  const goNext = useCallback(() => {
    setStep((current) => {
      switch (current) {
        case 'details':
          return canProceedDetails ? 'extras' : 'details';
        case 'extras':
          return 'payment';
        case 'payment':
          return canProceedPayment ? 'review' : 'payment';
        case 'review':
          return 'complete';
        default:
          return current;
      }
    });
  }, [canProceedDetails, canProceedPayment]);

  const goBack = useCallback(() => {
    setStep((current) => {
      switch (current) {
        case 'extras':
          return 'details';
        case 'payment':
          return 'extras';
        case 'review':
          return 'payment';
        case 'complete':
          return 'review';
        default:
          return current;
      }
    });
  }, []);

  const priceEstimate = useMemo(() => {
    if (!flight.origin || !flight.destination) return 0;
    let base = 220;
    if (extras.luggage) base += 40;
    if (extras.seatChoice) base += 10;
    if (extras.quietSeat) base += 20;
    if (extras.assistance) base += 0;
    return base;
  }, [flight.origin, flight.destination, extras]);

  const bookingComplete = step === 'complete';

  const handleConfirmBooking = async () => {
    if (!canProceedPayment || submitting) return;
    setSubmitting(true);
    try {
      // In canon this will go via bookingService and paymentService
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const id = `HGO2-${Math.floor(Math.random() * 999999)
        .toString()
        .padStart(6, '0')}`;
      setBookingId(id);
      setStep('complete');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'details':
        return (
          <EmotionalCard className="p-4 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm md:text-base font-semibold text-slate-900">
                  Passenger & flight details
                </h2>
                <p className="text-xs text-slate-600 max-w-md">
                  We’ll keep this gentle and linear. No tricks, no upsell blasts.
                </p>
              </div>
              <VoiceStatus
                isListening={isListening}
                transcript={transcript}
                lastIntent={lastIntent}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-700 space-y-1">
                Full name
                <input
                  type="text"
                  value={passenger.fullName}
                  onChange={(e) =>
                    setPassenger((p) => ({ ...p, fullName: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 space-y-1">
                Email address
                <input
                  type="email"
                  value={passenger.email}
                  onChange={(e) =>
                    setPassenger((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-700 space-y-1">
                From
                <input
                  type="text"
                  value={flight.origin}
                  onChange={(e) =>
                    setFlight((f) => ({ ...f, origin: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 space-y-1">
                To
                <input
                  type="text"
                  value={flight.destination}
                  onChange={(e) =>
                    setFlight((f) => ({ ...f, destination: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-700 space-y-1">
                Date
                <input
                  type="date"
                  value={flight.date}
                  onChange={(e) =>
                    setFlight((f) => ({ ...f, date: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 space-y-1">
                Time of day
                <select
                  value={flight.timeOfDay}
                  onChange={(e) =>
                    setFlight((f) => ({
                      ...f,
                      timeOfDay: e.target.value as FlightDetails['timeOfDay'],
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="any">Any time</option>
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </label>
            </div>

            <label className="text-xs font-medium text-slate-700 space-y-1">
              Mobility or sensory needs (optional)
              <textarea
                value={passenger.mobilityNeeds}
                onChange={(e) =>
                  setPassenger((p) => ({ ...p, mobilityNeeds: e.target.value }))
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm min-h-[72px]"
                placeholder="Mobility assistance, quiet boarding, etc."
              />
            </label>

            <div className="flex items-center justify-between pt-2">
              <VoiceRecognition
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
                hint="Tell me your route and date in one go if that’s easier."
              />
              <button
                type="button"
                disabled={!canProceedDetails}
                onClick={goNext}
                className="inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-xs font-medium text-white disabled:opacity-40"
              >
                Continue
              </button>
            </div>
          </EmotionalCard>
        );

      case 'extras':
        return (
          <EmotionalCard className="p-4 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm md:text-base font-semibold text-slate-900">
                  Extras & comfort
                </h2>
                <p className="text-xs text-slate-600 max-w-md">
                  Gentle toggles, no pressure. Everything here is optional.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <label className="inline-flex items-start gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={extras.luggage}
                  onChange={(e) =>
                    setExtras((x) => ({ ...x, luggage: e.target.checked }))
                  }
                />
                <span>
                  Checked luggage
                  <span className="block text-[11px] text-slate-500">
                    Add standard checked baggage to your booking.
                  </span>
                </span>
              </label>

              <label className="inline-flex items-start gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={extras.seatChoice}
                  onChange={(e) =>
                    setExtras((x) => ({ ...x, seatChoice: e.target.checked }))
                  }
                />
                <span>
                  Choose seat
                  <span className="block text-[11px] text-slate-500">
                    Select your aisle/window preference where available.
                  </span>
                </span>
              </label>

              <label className="inline-flex items-start gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={extras.quietSeat}
                  onChange={(e) =>
                    setExtras((x) => ({ ...x, quietSeat: e.target.checked }))
                  }
                />
                <span>
                  Quiet zone seat
                  <span className="block text-[11px] text-slate-500">
                    Where the airline supports it, we’ll request a quieter area.
                  </span>
                </span>
              </label>

              <label className="inline-flex items-start gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={extras.assistance}
                  onChange={(e) =>
                    setExtras((x) => ({ ...x, assistance: e.target.checked }))
                  }
                />
                <span>
                  Airport assistance
                  <span className="block text-[11px] text-slate-500">
                    Meet-and-assist for navigation, boarding and transfers.
                  </span>
                </span>
              </label>
            </div>

            <label className="text-xs font-medium text-slate-700 space-y-1">
              Additional notes (optional)
              <textarea
                value={extras.notes}
                onChange={(e) =>
                  setExtras((x) => ({ ...x, notes: e.target.value }))
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm min-h-[72px]"
                placeholder="Food preferences, sensory triggers, etc."
              />
            </label>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={goBack}
                className="text-xs text-slate-600 hover:text-slate-800"
              >
                Back
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-xs font-medium text-white"
              >
                Continue
              </button>
            </div>
          </EmotionalCard>
        );

      case 'payment':
        return (
          <EmotionalCard className="p-4 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm md:text-base font-semibold text-slate-900">
                  Payment
                </h2>
                <p className="text-xs text-slate-600 max-w-md">
                  We’ll keep this quick. No hidden extras.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-700 space-y-1">
                Card number
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={payment.cardNumber}
                  onChange={(e) =>
                    setPayment((p) => ({ ...p, cardNumber: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  placeholder="0000 0000 0000 0000"
                />
              </label>

              <label className="text-xs font-medium text-slate-700 space-y-1">
                Expiry
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={payment.expiry}
                  onChange={(e) =>
                    setPayment((p) => ({ ...p, expiry: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  placeholder="MM/YY"
                />
              </label>

              <label className="text-xs font-medium text-slate-700 space-y-1">
                CVC
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={payment.cvc}
                  onChange={(e) =>
                    setPayment((p) => ({ ...p, cvc: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  placeholder="123"
                />
              </label>

              <label className="text-xs font-medium text-slate-700 space-y-1">
                Billing postcode
                <input
                  type="text"
                  value={payment.billingZip}
                  onChange={(e) =>
                    setPayment((p) => ({ ...p, billingZip: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={goBack}
                className="text-xs text-slate-600 hover:text-slate-800"
              >
                Back
              </button>
              <button
                type="button"
                disabled={!canProceedPayment}
                onClick={goNext}
                className="inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-xs font-medium text-white disabled:opacity-40"
              >
                Review
              </button>
            </div>
          </EmotionalCard>
        );

      case 'review':
        return (
          <EmotionalCard className="p-4 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm md:text-base font-semibold text-slate-900">
                  Review & confirm
                </h2>
                <p className="text-xs text-slate-600 max-w-md">
                  Last chance to tweak. Once you confirm, we’ll create your booking and
                  send a calm, clear summary.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-xs text-slate-700">
              <div className="space-y-1">
                <h3 className="font-semibold text-slate-900">Journey</h3>
                <p>
                  {flight.origin || '—'} → {flight.destination || '—'}
                </p>
                <p>{flight.date || 'No date selected'}</p>
                <p>Time of day: {flight.timeOfDay}</p>
              </div>

              <div className="space-y-1">
                <h3 className="font-semibold text-slate-900">Passenger</h3>
                <p>{passenger.fullName || 'No name provided'}</p>
                <p>{passenger.email || 'No email provided'}</p>
                {passenger.mobilityNeeds && (
                  <p className="text-slate-600">
                    Needs: {passenger.mobilityNeeds}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <h3 className="font-semibold text-slate-900">Extras</h3>
                <ul className="list-disc ml-4 space-y-0.5">
                  {extras.luggage && <li>Checked luggage</li>}
                  {extras.seatChoice && <li>Seat choice</li>}
                  {extras.quietSeat && <li>Quiet zone seat (where supported)</li>}
                  {extras.assistance && <li>Airport assistance</li>}
                  {!extras.luggage &&
                    !extras.seatChoice &&
                    !extras.quietSeat &&
                    !extras.assistance && <li>No extras selected</li>}
                </ul>
                {extras.notes && (
                  <p className="mt-1 text-slate-600">Notes: {extras.notes}</p>
                )}
              </div>

              <div className="space-y-1">
                <h3 className="font-semibold text-slate-900">Price estimate</h3>
                <p>
                  Estimated total:{' '}
                  <span className="font-semibold">
                    £{priceEstimate.toFixed(0)}
                  </span>
                </p>
                <p className="text-[11px] text-slate-500">
                  Final price may vary slightly once the booking provider confirms.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={goBack}
                className="text-xs text-slate-600 hover:text-slate-800"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white disabled:opacity-40"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing…
                  </>
                ) : (
                  'Confirm booking'
                )}
              </button>
            </div>
          </EmotionalCard>
        );

      default: {
        // Previously returned null; now a safe, user-facing fallback
        return (
          <EmotionalCard className="p-4 text-sm text-slate-700 text-center">
            Something unexpected happened with the booking steps. Please go back or
            refresh the page to restart the flow.
          </EmotionalCard>
        );
      }
    }
  };

  if (bookingComplete) {
    return (
      <CalmSection className="min-h-screen bg-gradient-to-b from-sky-50 via-slate-50 to-emerald-50">
        <div className="container mx-auto px-4 py-8 flex flex-col gap-6">
          <header className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
                Flight booked (emotionally aware)
              </h1>
              <p className="text-sm text-slate-600 max-w-xl mt-1">
                We’ll keep notifications calm and clear. You can always revisit this
                journey from your profile later.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <ResonanceIndicator level="ready" />
              <HealMonitor />
              <DogsBodLoader />
            </div>
          </header>

          <EmotionalCard className="p-6 space-y-3">
            <p className="text-sm text-slate-700">
              Your booking reference is{' '}
              <span className="font-semibold">
                {bookingId ?? 'pending-confirmation'}
              </span>
              .
            </p>
            <p className="text-xs text-slate-600">
              A confirmation email will be sent to {passenger.email || 'your inbox'} once
              the airline/provider has confirmed everything.
            </p>

            <CartElle
              cartItems={[
                {
                  id: 'flight',
                  name: `${flight.origin || 'Origin'} → ${
                    flight.destination || 'Destination'
                  }`,
                  price: priceEstimate,
                  quantity: 1,
                },
              ]}
              onProceed={() => {
                // noop here, but Cart-Elle still gives emotional summary
              }}
              onAdjust={() => {
                // no adjustment after complete; included for API consistency
              }}
            />
          </EmotionalCard>
        </div>
      </CalmSection>
    );
  }

  return (
    <CalmSection className="min-h-screen bg-gradient-to-b from-sky-50 via-slate-50 to-emerald-50">
      <div className="container mx-auto px-4 py-6 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Book your flight – without the panic
            </h1>
            <p className="text-sm text-slate-600 max-w-xl mt-1">
              A calm, step-by-step booking flow tuned for neurodiverse travellers and
              anyone who hates frantic forms.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ResonanceIndicator level={resonanceLevel} />
            <HealMonitor />
            <DogsBodLoader />
          </div>
        </header>

        <main className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)]">
          <section>{renderStep()}</section>

          <section className="space-y-4">
            <EmotionalCard className="p-4 md:p-5 text-xs text-slate-700 space-y-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Session overview
              </h2>
              <p>
                Step:{' '}
                <span className="font-semibold">
                  {step === 'details'
                    ? 'Details'
                    : step === 'extras'
                    ? 'Extras'
                    : step === 'payment'
                    ? 'Payment'
                    : step === 'review'
                    ? 'Review'
                    : 'Complete'}
                </span>
              </p>
              <p>
                Route:{' '}
                {flight.origin && flight.destination
                  ? `${flight.origin} → ${flight.destination}`
                  : 'Not set yet'}
              </p>
              <p>Date: {flight.date || 'Not selected'}</p>
              <p>Estimate: £{priceEstimate.toFixed(0)}</p>
            </EmotionalCard>

            <EmotionalCard className="p-4 md:p-5">
              <VoiceRecognition
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
                hint="You can say things like “London to Rome next Friday, morning flight”."
              />
            </EmotionalCard>
          </section>
        </main>
      </div>
    </CalmSection>
  );
}
