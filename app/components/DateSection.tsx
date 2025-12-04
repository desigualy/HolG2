import React from 'react';

export interface DateSectionProps {
  label: string;
  value: string;
}

const DateSection: React.FC<DateSectionProps> = ({ label, value }) => {
  return (
    <div className="text-xs space-y-0.5">
      <p className="text-zinc-500 uppercase tracking-wide text-[10px]">
        {label}
      </p>
      <p className="text-zinc-100">{value}</p>
    </div>
  );
};

export default DateSection;
