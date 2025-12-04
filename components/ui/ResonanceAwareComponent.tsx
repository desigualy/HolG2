import { useEffect, useState } from 'react';
import { resonanceMappingService } from '@/services/emotional/resonanceMappingService';

// Extend the mapping type locally to include resonanceLevel
type BaseMapping = ReturnType<
  typeof resonanceMappingService.getCurrentMapping
>;

type ResonanceAwareMapping = BaseMapping & {
  // Many emotional models expose a resonance level string;
  // this aligns with how the component is already being used.
  resonanceLevel?: string;
};

export const ResonanceAwareComponent = () => {
  const [mapping, setMapping] = useState<ResonanceAwareMapping>(() =>
    resonanceMappingService.getCurrentMapping() as ResonanceAwareMapping
  );

  useEffect(() => {
    const handleMappingUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<ResonanceAwareMapping>;
      setMapping(customEvent.detail);
    };

    window.addEventListener(
      'resonanceMappingUpdate',
      handleMappingUpdate
    );

    return () => {
      window.removeEventListener(
        'resonanceMappingUpdate',
        handleMappingUpdate
      );
    };
  }, []);

  const levelClass = mapping.resonanceLevel ?? 'unknown';

  return (
    <div className={`resonance-${levelClass}`}>
      {/* TODO: expand this to actually adapt UI based on mapping */}
    </div>
  );
};

// Default export should not be a dead stub – wire it through.
export default function AutoStubComponent() {
  return <ResonanceAwareComponent />;
}
