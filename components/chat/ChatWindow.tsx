import React from 'react';

export interface ChatMessage {
  id: string;
  from: 'user' | 'agent';
  text: string;
}

export interface ChatWindowProps {
  messages: ChatMessage[];
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages }) => {
  return (
    <div className="flex h-64 flex-col gap-2 overflow-y-auto rounded-xl border border-zinc-800 bg-black/80 p-3 text-xs">
      {messages.map((m) => (
        <div
          key={m.id}
          className={`max-w-[80%] rounded-lg px-2 py-1 ${
            m.from === 'user'
              ? 'ml-auto bg-emerald-700/30 text-emerald-50'
              : 'mr-auto bg-zinc-800 text-zinc-50'
          }`}
        >
          {m.text}
        </div>
      ))}
    </div>
  );
};

export default ChatWindow;
