import React from 'react';

export interface AIEnhancementAlertProps {
  message: string;
}

const AIEnhancementAlert: React.FC<AIEnhancementAlertProps> = ({ message }) => {
  return (
    <div className="rounded-md border border-emerald-600 bg-emerald-950 px-3 py-2 text-xs text-emerald-100">
      {message}
    </div>
  );
};

export default AIEnhancementAlert;
