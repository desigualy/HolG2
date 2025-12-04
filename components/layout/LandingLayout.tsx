
import React from 'react';

export interface LandingLayoutProps {
  hero: React.ReactNode;
  children?: React.ReactNode;
}

export const LandingLayout: React.FC<LandingLayoutProps> = ({
  hero,
  children,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-zinc-100">
      <header className="border-b border-zinc-900/80 bg-black/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-4">
          <div className="text-sm font-semibold tracking-wide">
            LovDev<span className="text-emerald-400">.ai</span>
          </div>
          <div className="text-[11px] text-zinc-500">
            Agentic build studio for real humans.
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        {hero}
        {children}
      </main>
    </div>
  );
};

export default LandingLayout;
