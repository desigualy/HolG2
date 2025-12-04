export const runtime = 'edge';

interface PageProps {
  params: { bookingId: string };
}

export default function BookingCancelPage({ params }: PageProps) {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Cancel booking</h1>
        <p className="text-sm text-zinc-300">
          You are viewing the cancellation flow for booking{' '}
          <span className="font-mono">{params.bookingId}</span>.
        </p>
      </section>
    </main>
  );
}
