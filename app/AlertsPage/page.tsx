export const runtime = 'edge';

export default function AlertsPageAlias() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-6">
      <section className="max-w-3xl mx-auto space-y-2">
        <h1 className="text-xl font-semibold">Alerts (Legacy Route)</h1>
        <p className="text-sm text-zinc-400">
          This path mirrors the main alerts page for older bookmarks.
        </p>
      </section>
    </main>
  );
}
