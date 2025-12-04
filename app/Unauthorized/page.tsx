export const runtime = 'edge';

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 flex flex-col items-center justify-center px-4">
      <h1 className="text-2xl font-semibold mb-2">Not authorised</h1>
      <p className="text-sm text-zinc-400">
        You do not have permission to access this route.
      </p>
    </main>
  );
}
