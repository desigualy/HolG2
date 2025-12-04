export const runtime = 'edge';

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 flex items-center justify-center px-4">
      <section className="w-full max-w-md space-y-3">
        <h1 className="text-xl font-semibold">Reset password</h1>
        <p className="text-sm text-zinc-400">
          Enter the email associated with your account to receive a secure reset link.
        </p>
      </section>
    </main>
  );
}
