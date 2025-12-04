import React from 'react';

export interface VoiceWaveProps {
  active: boolean;
}

const VoiceWave: React.FC<VoiceWaveProps> = ({ active }) => {
  return (
    <div className="flex h-4 items-end gap-[2px]">
      {[4, 8, 3, 6, 5].map((h, idx) => (
        <span
          key={idx}
          className={`w-[3px] rounded-full bg-emerald-500 transition-all ${
            active ? `h-${h}` : 'h-1'
          }`}
        />
      ))}
    </div>
  );
};

export default VoiceWave;
