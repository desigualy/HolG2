
import React from 'react';
import ChMessageList from './ChMessageList';
import ChInput from './ChInput';
import ChStatusBar from './ChStatusBar';

export interface ChMessage {
  id: string;
  role: 'user' | 'ch';
  content: string;
  timestamp: string;
}

export interface ChConsoleProps {
  messages: ChMessage[];
  status?: string;
  onSend: (text: string) => void;
}

const ChConsole: React.FC<ChConsoleProps> = ({ messages, status, onSend }) => {
  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden">
      <ChStatusBar status={status} />
      <div className="flex-1 overflow-y-auto p-3">
        <ChMessageList messages={messages} />
      </div>
      <div className="border-t border-zinc-800 p-2">
        <ChInput onSend={onSend} />
      </div>
    </div>
  );
};
export default ChConsole;
