export const runtime = 'edge';

export default function AdminMaintenancePage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-6">
      <section className="max-w-4xl mx-auto space-y-2">
        <h1 className="text-xl font-semibold">Admin · Maintenance</h1>
        <p className="text-sm text-zinc-400">
          Configure maintenance windows and view current service status.
        </p>
      </section>
    </main>
  );
}
