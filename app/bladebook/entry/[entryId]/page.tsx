export const runtime = 'edge';

interface PageProps {
  params: { entryId: string };
}

export default function BladebookEntryDetailPage({ params }: PageProps) {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-3xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">BladeBook entry</h1>
        <p className="text-sm text-zinc-300">
          Viewing entry <span className="font-mono">{params.entryId}</span>.
        </p>
      </section>
    </main>
  );
}
