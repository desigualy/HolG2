import React from 'react';

export interface BladeBookActionsProps {
  onEdit?: () => void;
  onArchive?: () => void;
  onShare?: () => void;
}

const BladeBookActions: React.FC<BladeBookActionsProps> = ({
  onEdit,
  onArchive,
  onShare,
}) => {
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      <button
        type="button"
        onClick={onEdit}
        className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-zinc-100 hover:border-emerald-500"
      >
        Edit
      </button>
      <button
        type="button"
        onClick={onArchive}
        className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-zinc-100 hover:border-yellow-500"
      >
        Archive
      </button>
      <button
        type="button"
        onClick={onShare}
        className="rounded-md border border-emerald-600 bg-emerald-700/10 px-2 py-1 text-emerald-200 hover:bg-emerald-700/20"
      >
        Share
      </button>
    </div>
  );
};

export default BladeBookActions;
