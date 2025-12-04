export const runtime = 'edge';

export default function ArchiveSearchResultsPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-3xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Archive results</h1>
        <p className="text-sm text-zinc-300">
          Results from your last archive search will appear here.
        </p>
      </section>
    </main>
  );
}
