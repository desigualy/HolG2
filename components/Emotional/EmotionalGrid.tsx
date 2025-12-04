
import React from 'react';
import EmotionalCard from './EmotionalCard';
import type { EmotionTone } from '@/components/Common/EmotionChip';

export interface EmotionalGridItem {
  id: string;
  title: string;
  description?: string;
  tone: EmotionTone;
  intensity: number;
}

export interface EmotionalGridProps {
  items: EmotionalGridItem[];
}

export const EmotionalGrid: React.FC<EmotionalGridProps> = ({ items }) => {
  if (!items.length) {
    return (
      <p className="text-xs text-zinc-500">
        No emotional readings available for this window.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <EmotionalCard key={item.id} {...item} />
      ))}
    </div>
  );
};

export default EmotionalGrid;
