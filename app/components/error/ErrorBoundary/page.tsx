export const runtime = 'edge';

export default function ErrorBoundaryPreviewPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-6">
      <section className="max-w-3xl mx-auto space-y-2">
        <h1 className="text-xl font-semibold">Error boundary</h1>
        <p className="text-sm text-zinc-300">
          Preview route for error boundary behaviour and styling.
        </p>
      </section>
    </main>
  );
}
