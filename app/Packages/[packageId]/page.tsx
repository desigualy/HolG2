export const runtime = 'edge';

interface PageProps {
  params: { packageId: string };
}

export default function PackageDetailPage({ params }: PageProps) {
  return (
    <main className="min-h-screen bg-black text-zinc-100 px-4 py-8">
      <section className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-semibold">Package details</h1>
        <p className="text-sm text-zinc-300">
          Details for package <span className="font-mono">{params.packageId}</span>.
        </p>
      </section>
    </main>
  );
}
