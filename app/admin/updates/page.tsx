export const runtime = 'edge';

export default function AdminUpdatesPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-6">
      <section className="max-w-4xl mx-auto space-y-2">
        <h1 className="text-xl font-semibold">Admin · Updates</h1>
        <p className="text-sm text-zinc-400">
          Track recent changes, releases, and important runtime notices.
        </p>
      </section>
    </main>
  );
}
