interface ResonanceFilterProps {
  resonanceLevel: number;
  palette: {
    primary: string;
    background: string;
  };
}

export const ResonanceFilter = ({
  resonanceLevel,
  palette
}: ResonanceFilterProps) => {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        <div 
          className="w-32 h-2 rounded-full"
          style={{ backgroundColor: `${palette.primary}30` }}
        >
          <div 
            className="h-full rounded-full"
            style={{ 
              width: `${resonanceLevel * 100}%`,
              backgroundColor: palette.primary
            }}
          ></div>
        </div>
        <span className="text-sm">
          Resonance: {Math.round(resonanceLevel * 100)}%
        </span>
      </div>
      
      <div className="text-sm opacity-75">
        Showing signals with {Math.round((resonanceLevel - 0.2) * 100)}% to {Math.round((resonanceLevel + 0.2) * 100)}% resonance
      </div>
    </div>
  );
};
export default function AutoStubComponent() { return null; }
