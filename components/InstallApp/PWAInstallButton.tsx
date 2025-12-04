'use client';

import React from 'react';

export interface PWAInstallButtonProps {
  onInstall?: () => void;
}

const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ onInstall }) => {
  return (
    <button
      type="button"
      onClick={onInstall}
      className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-emerald-500"
    >
      Install HolidayGo2
    </button>
  );
};

export default PWAInstallButton;
