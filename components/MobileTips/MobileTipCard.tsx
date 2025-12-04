'use client';

import { useState } from 'react';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';

interface MobileTipCardProps {
  tip: {
    id: string;
    title: string;
    summary: string;
    body: string;
    voicePrompt?: string;
  };
  index: number;
  resonance: number;
}

export default function MobileTipCard({ tip, index }: MobileTipCardProps) {
  const [expanded, setExpanded] = useState(false);

  const handlePlay = () => {
    triggerCalmNotification('Playing calm tip audio');
  };

  return (
    <article className="mobile-tip-card">
      <header className="mobile-tip-header">
        <div className="mobile-tip-index">{index + 1}</div>
        <div className="mobile-tip-title">
          <h3>{tip.title}</h3>
        </div>
      </header>

      <p className="mobile-tip-summary">{tip.summary}</p>

      {expanded && <p className="mobile-tip-body">{tip.body}</p>}

      <footer className="mobile-tip-footer">
        <button
          type="button"
          onClick={() => setExpanded(prev => !prev)}
          className="ios-button px-3 py-1 text-xs"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
        <button
          type="button"
          onClick={handlePlay}
          className="ios-button px-3 py-1 text-xs"
        >
          Play calm audio
        </button>
      </footer>
    </article>
  );
}
