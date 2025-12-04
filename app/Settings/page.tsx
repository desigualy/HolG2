export const runtime = 'edge';

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-3xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-zinc-300">
          Global application settings and advanced controls.
        </p>
      </section>
    </main>
  );
}
