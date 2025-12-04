export const runtime = 'edge';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-10">
      <section className="max-w-5xl mx-auto space-y-4">
        <h1 className="text-3xl font-semibold">HolidayGo2</h1>
        <p className="text-sm text-zinc-300">
          Calm, agent-assisted trip planning with a focus on how the journey feels, not just the price.
        </p>
      </section>
    </main>
  );
}
