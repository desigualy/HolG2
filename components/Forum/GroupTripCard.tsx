import React from 'react';

export interface GroupTripCardProps {
  title: string;
  members: number;
  destination: string;
  dateRange: string;
}

const GroupTripCard: React.FC<GroupTripCardProps> = ({
  title,
  members,
  destination,
  dateRange,
}) => {
  return (
    <article className="rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-xs text-zinc-100">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-zinc-300">
        {destination} · {dateRange}
      </p>
      <p className="text-[11px] text-zinc-400 mt-1">
        {members} traveller{members === 1 ? '' : 's'} in this group.
      </p>
    </article>
  );
};

export default GroupTripCard;
