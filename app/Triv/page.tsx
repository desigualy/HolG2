export const runtime = 'edge';

export default function TrivPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Miss Triv</h1>
        <p className="text-sm text-zinc-300">
          Lightweight hints, prompts, and nudges when you get stuck.
        </p>
      </section>
    </main>
  );
}
