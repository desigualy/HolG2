'use client';

import React from 'react';

interface ChAtIntroProps {
  onStartChat: () => void;
}

const bulletClass =
  'flex items-start gap-2 text-sm text-neutral-200 leading-relaxed';

export default function ChAtIntro({ onStartChat }: ChAtIntroProps) {
  return (
    <div className="w-full h-full flex items-center justify-center px-4 py-10">
      <div className="max-w-xl w-full rounded-2xl bg-slate-950/80 border border-slate-700/70 shadow-xl p-6 md:p-8 space-y-6">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-emerald-400">
            Pantheon · HolidayGo2
          </p>
          <h1 className="text-2xl md:text-3xl font-semibold text-emerald-50">
            Meet <span className="text-emerald-300">Ch@</span>
          </h1>
          <p className="text-sm text-slate-300">
            Your session-aware travel co-pilot. Voice-first, emotionally tuned,
            and wired into the rest of the agent network.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
            What Ch@ actually does
          </h2>
          <ul className="space-y-2">
            <li className={bulletClass}>
              <span className="mt-1 text-emerald-400">●</span>
              <span>
                Routes your questions through the DeepSeek LLM core and returns
                travel-focused answers with emotional awareness baked in.
              </span>
            </li>
            <li className={bulletClass}>
              <span className="mt-1 text-emerald-400">●</span>
              <span>
                Logs each interaction into the soulprint / session layer so
                other agents (CARTA, Ms Trav-Elle, He@l) can respond more
                intelligently.
              </span>
            </li>
            <li className={bulletClass}>
              <span className="mt-1 text-emerald-400">●</span>
              <span>
                Respects cognitive load — built to work cleanly with
                neurodiverse users and voice-only flows.
              </span>
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
            Before we start
          </h2>
          <p className="text-xs text-slate-300">
            Don’t share sensitive IDs, card numbers, or anything you wouldn’t
            tell a human travel agent you trust. Ch@ will remember the emotional
            shape of this session, not the literal transcript.
          </p>
        </section>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onStartChat}
            className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium
                       bg-emerald-500 text-slate-950 hover:bg-emerald-400
                       focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950
                       transition-colors"
          >
            Start talking with Ch@
          </button>
          <p className="text-[11px] text-slate-400 leading-snug">
            Tip: speak naturally. If voice fails, you can always fall back to
            typing — Ch@ will adapt either way.
          </p>
        </div>
      </div>
    </div>
  );
}
