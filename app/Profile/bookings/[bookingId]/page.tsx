// app/Profile/bookings/[bookingId]/page.tsx

export const runtime = 'edge';

interface PageProps {
  params: { bookingId: string };
}

export default function BookingDetailsPage({ params }: PageProps) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-2xl font-semibold text-slate-900">
          Booking details
        </h1>
        <p className="text-sm text-slate-600">
          You&apos;re viewing details for booking{' '}
          <span className="font-mono text-slate-800">
            {params.bookingId}
          </span>
          .
        </p>
        <p className="text-xs text-slate-500">
          This page will eventually show your full itinerary, resonance impact,
          and any relevant cancellation options.
        </p>
      </section>
    </main>
  );
}
