export const runtime = 'edge';

export default function HotelSearchPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Search hotels</h1>
        <p className="text-sm text-zinc-300">
          Choose destination, dates, and guests to begin a hotel search.
        </p>
      </section>
    </main>
  );
}
