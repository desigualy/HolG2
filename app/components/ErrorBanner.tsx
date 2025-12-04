import React from 'react';

export interface ErrorBannerProps {
  message: string;
}

const ErrorBanner: React.FC<ErrorBannerProps> = ({ message }) => {
  return (
    <div className="rounded-md border border-red-600 bg-red-950 px-3 py-2 text-xs text-red-100">
      {message}
    </div>
  );
};

export default ErrorBanner;
