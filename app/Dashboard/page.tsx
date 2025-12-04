export const runtime = 'edge';

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-6">
      <section className="max-w-5xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-zinc-400">
          Overview of your journeys, recent activity, and agent status.
        </p>
      </section>
    </main>
  );
}
