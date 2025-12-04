
import React from 'react';

export interface ChMessage {
  id: string;
  role: 'user' | 'ch';
  content: string;
  timestamp: string;
}

export interface ChMessageListProps {
  messages: ChMessage[];
}

const ChMessageList: React.FC<ChMessageListProps> = ({ messages }) => {
  return (
    <div className="space-y-3">
      {messages.map(m => (
        <div key={m.id} className="space-y-1">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wide">
            {m.role === 'user' ? 'You' : 'Ch@'} · {new Date(m.timestamp).toLocaleTimeString()}
          </p>
          <div className={m.role==='user'
              ?'bg-zinc-900 text-zinc-200 p-3 rounded-lg'
              :'bg-emerald-900/30 text-emerald-200 p-3 rounded-lg border border-emerald-800'}>
            {m.content}
          </div>
        </div>
      ))}
      {messages.length===0 && (
        <p className="text-xs text-zinc-500">Start the conversation.</p>
      )}
    </div>
  );
};
export default ChMessageList;
