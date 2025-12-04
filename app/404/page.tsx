export const runtime = 'edge';

export default function NotFound404Page() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-black text-zinc-100">
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-sm text-zinc-400">The page you were looking for is not on this path.</p>
    </main>
  );
}
