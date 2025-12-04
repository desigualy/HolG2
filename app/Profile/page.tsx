export const runtime = 'edge';

export default function ProfileLandingPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-10">
      <section className="max-w-3xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-sm text-zinc-300">
          Central space to manage your details, trips, and agent preferences.
        </p>
      </section>
    </main>
  );
}
