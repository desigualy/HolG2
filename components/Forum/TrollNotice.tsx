// components/Forum/TrollNotice.tsx

'use client';

import React from 'react';
import { getAgentAvatar } from '@/agents/AgentAvatar';

interface TrollNoticeProps {
  className?: string;
}

const TrollNotice = ({ className = '' }: TrollNoticeProps) => {
  const baseClasses =
    'border border-soft-divider rounded-xl p-4 bg-amber-50/50';
  const mergedClassName = className
    ? `${baseClasses} ${className}`
    : baseClasses;

  // Canonical Troll avatar (may be null → handle safely)
  const avatar = getAgentAvatar('troll');

  // Safe fallbacks in case avatar is null
  const avatarEmoji = avatar?.emoji ?? '👣';
  const avatarColor = avatar?.color ?? '#facc15'; // amber-500 fallback
  const avatarLabel = avatar?.label ?? 'Troll';

  return (
    <div className={mergedClassName}>
      <div className="flex items-start">
        {/* Avatar */}
        <div className="mr-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-sm"
            style={{ background: avatarColor }}
            aria-label={avatarLabel}
            title={avatarLabel}
          >
            <span className="drop-shadow-sm">{avatarEmoji}</span>
          </div>
        </div>

        {/* Content */}
        <div>
          <div className="font-gentle mb-1 flex items-center">
            <span className="mr-2">Troll&apos;s Notice</span>
            <span className="text-xs px-2 py-1 bg-amber-100 rounded-full">
              Active Monitoring
            </span>
          </div>

          <p className="text-soft-foreground">
            &quot;Ah, gather &apos;round lads and lasses! Remember – be kind,
            be truthful, and keep yer wits about ye. I&apos;m watchin&apos;
            over these parts with a sharp eye and a sharper tongue for
            mischief. Speak with respect or ye&apos;ll be hearin&apos; from
            me!&quot;
          </p>
        </div>
      </div>
    </div>
  );
};

export default TrollNotice;
