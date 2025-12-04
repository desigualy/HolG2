export const runtime = 'edge';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-3xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">About HolidayGo2</h1>
        <p className="text-sm text-zinc-300">
          This space explains what the platform does: calm, voice-first travel planning with
          neurodiverse-friendly design and agentic support.
        </p>
      </section>
    </main>
  );
}
