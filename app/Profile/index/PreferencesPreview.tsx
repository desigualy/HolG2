'use client';

import React from 'react';

export interface PreferencePreview {
  id: string;
  label: string;
  value: string;
}

interface PreferencesPreviewProps {
  items: PreferencePreview[];
  onEdit?: () => void;
}

const PreferencesPreview: React.FC<PreferencesPreviewProps> = ({
  items,
  onEdit,
}) => {
  return (
    <div className="rounded-lg border bg-white p-4 text-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">
          Travel preferences
        </h3>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            Edit
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-gray-500">
          Tell us about your pace, sensory preferences, and ideal trips so we
          can tune recommendations to your nervous system.
        </p>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{item.label}</span>
              <span className="text-xs font-medium text-gray-900">
                {item.value}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PreferencesPreview;