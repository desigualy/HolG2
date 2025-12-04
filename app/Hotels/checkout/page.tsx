export const runtime = 'edge';

export default function HotelCheckoutPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-3xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Hotel checkout</h1>
        <p className="text-sm text-zinc-300">
          Confirm guest details and payment to complete your stay.
        </p>
      </section>
    </main>
  );
}
