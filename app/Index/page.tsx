export const runtime = 'edge';

export default function IndexAliasPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 flex items-center justify-center px-4">
      <section className="max-w-xl space-y-3 text-center">
        <h1 className="text-3xl font-semibold">HolidayGo2 index</h1>
        <p className="text-sm text-zinc-300">
          Legacy index route pointing to the main home experience.
        </p>
      </section>
    </main>
  );
}
