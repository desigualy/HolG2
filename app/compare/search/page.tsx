export const runtime = 'edge';

export default function Page() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Search to compare</h1>
        <p className="text-sm text-zinc-300">
          Pick items or routes you want to compare in detail.
        </p>
      </section>
    </main>
  );
}
