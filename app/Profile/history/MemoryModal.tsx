'use client';

import React from 'react';
import type { HistoryEntry } from './appProfilehistoryHistoryTimeline';

interface MemoryModalProps {
  entry: HistoryEntry | null;
  open: boolean;
  onClose: () => void;
}

const MemoryModal: React.FC<MemoryModalProps> = ({ entry, open, onClose }) => {
  if (!open || !entry) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="max-h-[80vh] w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-xs text-gray-400">
              {new Date(entry.date).toLocaleString()}
            </p>
            <h3 className="text-sm font-semibold text-gray-900">
              {entry.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="space-y-3 px-4 py-4 text-sm">
          {entry.location && (
            <p className="text-gray-600">
              <span className="font-medium">Location: </span>
              {entry.location}
            </p>
          )}
          {typeof entry.resonanceScore === 'number' && (
            <p className="text-gray-600">
              <span className="font-medium">Resonance: </span>
              {entry.resonanceScore}%
            </p>
          )}
          {entry.notes && (
            <p className="whitespace-pre-wrap text-gray-700">{entry.notes}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemoryModal;