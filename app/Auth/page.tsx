export const runtime = 'edge';

export default function AuthLandingPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 flex items-center justify-center px-4">
      <section className="w-full max-w-md space-y-3">
        <h1 className="text-xl font-semibold">Sign in to continue</h1>
        <p className="text-sm text-zinc-400">
          Access your saved trips, preferences, and emotional journey history.
        </p>
      </section>
    </main>
  );
}
