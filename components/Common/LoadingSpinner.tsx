
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center p-4">
      <div className="h-5 w-5 border-2 border-zinc-700 border-t-emerald-500 rounded-full animate-spin" />
    </div>
  );
};

export default LoadingSpinner;
