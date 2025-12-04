'use client';

import React from 'react';

export interface ChatWindowProps {
  input?: string | null;
  output?: string | null;
  status?: string;
  persona?: string;
  listening?: boolean;
  onSendMessage?: (message: string) => void;
  // Allow extra props from tests or future agents without type explosions
  [key: string]: any;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  input,
  output,
  status,
  persona = 'Agent',
  listening = false,
}) => {
  return (
    <div className="w-full h-full flex flex-col bg-slate-950/90 text-slate-50">
      <header className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-[0.25em] text-emerald-400">
            Live Session
          </span>
          <span className="text-sm font-semibold">
            {persona === 'Ch@' ? 'Ch@ · Travel Co-pilot' : persona}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span
            className={`inline-flex h-2 w-2 rounded-full ${
              listening ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
            }`}
          />
          <span>{listening ? 'Listening' : 'Idle'}</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-3 px-4 py-3 overflow-y-auto">
        {output ? (
          <div className="self-start max-w-[80%] rounded-2xl bg-slate-800/80 px-3 py-2 text-sm">
            <div className="text-[10px] uppercase tracking-wide text-emerald-300 mb-1">
              {persona}
            </div>
            <div className="whitespace-pre-wrap break-words">{output}</div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 italic">
            Waiting for Ch@ to respond…
          </div>
        )}

        {input && (
          <div className="self-end max-w-[80%] rounded-2xl bg-emerald-600/80 px-3 py-2 text-sm">
            <div className="text-[10px] uppercase tracking-wide text-emerald-50/70 mb-1">
              You
            </div>
            <div className="whitespace-pre-wrap break-words">{input}</div>
          </div>
        )}
      </main>

      <footer className="px-4 py-2 border-t border-slate-800 text-xs flex items-center justify-between text-slate-400">
        <span>{status || 'Standing by…'}</span>
        <span className="text-[10px]">
          Voice {listening ? 'active' : 'paused'}
        </span>
      </footer>
    </div>
  );
};

export default ChatWindow;
