export const runtime = 'edge';

export default function LegacyAppShimPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 flex items-center justify-center px-4">
      <section className="max-w-xl text-center space-y-3">
        <h1 className="text-2xl font-semibold">Legacy app route</h1>
        <p className="text-sm text-zinc-400">
          This path exists for compatibility with older Next.js routing schemes.
        </p>
      </section>
    </main>
  );
}
