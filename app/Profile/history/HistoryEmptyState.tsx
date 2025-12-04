'use client';

import React from 'react';

interface HistoryEmptyStateProps {
  onCreateFirstMemory?: () => void;
}

const HistoryEmptyState: React.FC<HistoryEmptyStateProps> = ({
  onCreateFirstMemory,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
      <h3 className="mb-2 text-base font-semibold text-gray-900">
        No memories just yet
      </h3>
      <p className="mb-4 max-w-sm text-sm text-gray-500">
        When you complete trips with HolidayGo2, your emotionally-aware
        travel history will appear here as a calm timeline, not a noisy feed.
      </p>
      {onCreateFirstMemory && (
        <button
          type="button"
          onClick={onCreateFirstMemory}
          className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Add your first memory
        </button>
      )}
    </div>
  );
};

export default HistoryEmptyState;