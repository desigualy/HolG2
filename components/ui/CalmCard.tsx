'use client';

import React from 'react';

export interface CalmCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Optional semantic wrapper. Defaults to "div".
   */
  as?: 'div' | 'section' | 'article';
}

/**
 * CalmCard
 *
 * A soft, low-contrast card used across support / emotional UI.
 * Keeps styling consistent and non-shouty.
 */
export default function CalmCard({
  as: Component = 'div',
  className = '',
  children,
  ...rest
}: CalmCardProps) {
  return (
    <Component
      className={[
        'rounded-xl border border-border-subtle',
        'bg-surface-900/60',
        'p-4',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </Component>
  );
}
