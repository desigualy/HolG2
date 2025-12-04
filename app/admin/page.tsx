export const runtime = 'edge';

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-6">
      <section className="max-w-4xl mx-auto space-y-2">
        <h1 className="text-xl font-semibold">Admin · Control Center</h1>
        <p className="text-sm text-zinc-400">
          Entry point for the admin console and deep diagnostic tools.
        </p>
      </section>
    </main>
  );
}
