export const runtime = 'edge';

export default function Page() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-6">
      <section className="max-w-5xl mx-auto space-y-2">
        <h1 className="text-xl font-semibold">Core services</h1>
        <p className="text-sm text-zinc-300">
          Service status, latency, and error-rate overview.
        </p>
      </section>
    </main>
  );
}
