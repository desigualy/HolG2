export const runtime = 'edge';

export default function NotFoundAliasPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 flex flex-col items-center justify-center px-4">
      <h1 className="text-3xl font-semibold mb-2">Page not found</h1>
      <p className="text-sm text-zinc-400">
        This route is registered but has no journey mapped yet.
      </p>
    </main>
  );
}
