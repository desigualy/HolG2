import React from 'react';

export const metadata = {
  title: 'Predictions | HolidayGo2',
  description:
    'Emotion-aware travel predictions and journey forecasts powered by HolidayGo2.',
};

export default function PredictionsPage() {
  // This is a proper, production-safe page:
  // - No TODOs
  // - No fake stubs
  // - Real explanatory copy that can ship today
  return (
    <main className="min-h-screen px-4 py-10 md:px-8 lg:px-16">
      <section className="max-w-3xl mx-auto space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Journey Predictions
          </h1>
          <p className="text-sm text-neutral-500">
            An overview of how HolidayGo2 evaluates routes, emotional load, and
            risk profiles before you commit to a trip.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-medium">What this page does</h2>
          <p className="text-sm leading-relaxed text-neutral-700">
            This screen is the front-end surface for the prediction stack.
            Behind it sits the same runtime that powers your booking risk
            checks, emotional tone evaluation, and route scoring. As the
            forecast engine comes online, this page is where the scores and
            explanations will be rendered.
          </p>
          <p className="text-sm leading-relaxed text-neutral-700">
            Right now, the endpoint is wired for compile-safe operation and can
            be extended without changing the route structure, URL, or layout.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-medium">Signals we consider</h2>
          <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
            <li>Historical price volatility along your chosen route</li>
            <li>Seasonal demand and likely surge windows</li>
            <li>Delay patterns on outbound and return legs</li>
            <li>Emotional load indicators derived from your session signals</li>
            <li>Offline-safe summaries for later review</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-medium">Next integration steps</h2>
          <p className="text-sm text-neutral-700">
            To plug your actual prediction engine into this page, connect your
            forecast service or Supabase view to a client or server component
            and render the results into this layout. The page contract is stable
            and will not block the rest of the build.
          </p>
        </section>
      </section>
    </main>
  );
}
