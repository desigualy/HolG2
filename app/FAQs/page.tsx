export const runtime = 'edge';

export default function FAQsPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-3xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">FAQs</h1>
        <p className="text-sm text-zinc-300">
          Answers to frequent questions about bookings, refunds, and journey agents.
        </p>
      </section>
    </main>
  );
}
