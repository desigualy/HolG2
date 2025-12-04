export const runtime = 'edge';

interface PageProps {
  params: { flightId: string };
}

export default function FlightDetailPage({ params }: PageProps) {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Flight details</h1>
        <p className="text-sm text-zinc-300">
          Showing information for flight <span className="font-mono">{params.flightId}</span>.
        </p>
      </section>
    </main>
  );
}
