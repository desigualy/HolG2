'use client';

// agents/Ch@.tsx
import { useEffect, useState } from 'react';
import { useSpeechInput } from '@/hooks/useSpeechInput';
import { routeLLM } from '@/lib/llmRouting';
import { supabase } from '@/lib/supabaseClient';
import ChatWindow from '@/components/ChatWindow';
import { useAgentEngine } from '@/context/AgentEngine';
import ChAtIntro from '@/agents/ChAtIntro';

export default function ChAt() {
  const { agentState, setAgentState } =
    (useAgentEngine() as {
      agentState?: Record<string, any>;
      setAgentState?: (partial: Record<string, any>) => void;
    }) || {};

  const [response, setResponse] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('Standing by…');

  // ✅ match the actual hook return shape
  const { transcript, isListening, startListening } = useSpeechInput();

  const [introSeen, setIntroSeen] = useState<boolean>(false);

  useEffect(() => {
    if (!transcript) return;

    const runLLM = async () => {
      try {
        setStatus('Processing…');

        const res = await routeLLM(transcript);
        setResponse(res);

        setAgentState?.({
          ...agentState,
          chAt: transcript,
          lastTopic: res,
        });

        await supabase.from('query_logs').insert([
          {
            query: transcript,
            response: res,
            created_at: new Date().toISOString(),
          },
        ]);

        setStatus('Response received.');
      } catch (err) {
        console.error('Ch@ LLM route error', err);
        setStatus('Problem reaching the LLM route.');
      }
    };

    void runLLM();
  }, [transcript, agentState, setAgentState]);

  const handleStartChat = () => {
    setIntroSeen(true);
    startListening();
  };

  return (
    <div>
      {!introSeen ? (
        <ChAtIntro onStartChat={handleStartChat} />
      ) : (
        <ChatWindow
          input={transcript}
          output={response}
          status={status}
          persona="Ch@"
          listening={isListening}   // ✅ use isListening here
        />
      )}
    </div>
  );
}
