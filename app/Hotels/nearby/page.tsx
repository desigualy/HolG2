export const runtime = 'edge';

export default function HotelsNearbyPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-5xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Nearby hotels</h1>
        <p className="text-sm text-zinc-300">
          Location-based list of hotels closest to your current position.
        </p>
      </section>
    </main>
  );
}
