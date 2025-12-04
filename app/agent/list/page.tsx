export const runtime = 'edge';

export default function AgentListPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Agents</h1>
        <p className="text-sm text-zinc-300">
          Overview of available agents and their primary responsibilities.
        </p>
      </section>
    </main>
  );
}
