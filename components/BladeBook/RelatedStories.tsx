import React from 'react';
import BladeBookStoryCard, { BladeBookStoryCardProps } from './BladeBookStoryCard';

export interface RelatedStoriesProps {
  stories: BladeBookStoryCardProps[];
  heading?: string;
}

const RelatedStories: React.FC<RelatedStoriesProps> = ({ stories, heading }) => {
  if (!stories.length) return null;

  return (
    <section className="space-y-2 text-xs">
      {heading && (
        <h3 className="text-sm font-semibold text-zinc-100">{heading}</h3>
      )}
      <div className="space-y-2">
        {stories.map((story, idx) => (
          <BladeBookStoryCard key={idx} {...story} />
        ))}
      </div>
    </section>
  );
};

export default RelatedStories;
