export const runtime = 'edge';

export default function PackagesIndexPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Packages</h1>
        <p className="text-sm text-zinc-300">
          Browse bundled journeys curated for specific moods and budgets.
        </p>
      </section>
    </main>
  );
}
