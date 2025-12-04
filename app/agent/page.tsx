export const runtime = 'edge';

export default function AgentLandingPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-10">
      <section className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Agent tools</h1>
        <p className="text-sm text-zinc-300">
          Entry point to listings, status, and testing tools for the agent mesh.
        </p>
      </section>
    </main>
  );
}
