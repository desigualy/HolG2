// components/privacy/ConsentManager.tsx
import React, { useState } from 'react';

interface ConsentManagerProps {
  palette: {
    primary: string;
    background: string;
  };
}

// Local calm container used instead of missing CalmSection from UI lib
interface CalmSectionProps {
  resonance?: number;
  className?: string;
  children: React.ReactNode;
}

const CalmSection: React.FC<CalmSectionProps> = ({
  resonance,
  className = '',
  children,
}) => {
  const level = typeof resonance === 'number' ? resonance : 0.5;

  const moodClass =
    level >= 0.75
      ? 'ring-emerald-300 bg-emerald-50/60'
      : level >= 0.4
      ? 'ring-blue-200 bg-blue-50/60'
      : 'ring-sky-200 bg-sky-50/60';

  return (
    <section
      className={`rounded-xl border border-white/60 ring-1 ring-opacity-70 p-6 transition-all duration-500 ease-soft shadow-sm backdrop-blur-sm ${moodClass} ${className}`}
      aria-label="Sanctuary consent section"
      data-soulprint="safe"
    >
      {children}
    </section>
  );
};

interface ConsentToggleProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
  palette: {
    primary: string;
    background: string;
  };
}

export const ConsentManager: React.FC<ConsentManagerProps> = ({ palette }) => {
  const [consents, setConsents] = useState({
    essential: true,
    analytics: true,
    emotional: false,
    personalization: true,
    communications: true,
  });

  const handleConsentChange = (consentType: keyof typeof consents) => {
    setConsents(prev => ({
      ...prev,
      [consentType]: !prev[consentType],
    }));
  };

  const saveConsent = () => {
    // Real implementation would persist to backend / soulvault
    console.log('Consents updated:', consents);
    alert('Your sanctuary preferences have been saved');
  };

  return (
    <CalmSection resonance={0.7}>
      <h2 className="text-2xl font-calm mb-4">Sanctuary Consent Control</h2>

      <div className="space-y-6">
        <p>
          Control how your data is used within our sanctuary. These settings are
          designed with emotional integrity and granular control.
        </p>

        <div className="space-y-4">
          {/* Essential – cannot be disabled */}
          <div
            className="p-4 rounded-lg border"
            style={{ borderColor: palette.primary }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Essential Journey Data</h3>
              <span
                className="px-2 py-1 rounded text-xs"
                style={{ backgroundColor: `${palette.primary}20` }}
              >
                Always Active
              </span>
            </div>
            <p className="text-sm">
              Required for booking and managing your sanctuaries. Cannot be
              disabled.
            </p>
          </div>

          <ConsentToggle
            id="analytics"
            label="Sanctuary Analytics"
            description="Help us improve your experience through anonymized usage data."
            checked={consents.analytics}
            onChange={() => handleConsentChange('analytics')}
            palette={palette}
          />

          <ConsentToggle
            id="emotional"
            label="Emotional Resonance Tracking"
            description="Allow us to adjust your experience based on emotional patterns (opt-in)."
            checked={consents.emotional}
            onChange={() => handleConsentChange('emotional')}
            palette={palette}
          />

          <ConsentToggle
            id="personalization"
            label="Sanctuary Personalization"
            description="Personalize journey recommendations based on your preferences."
            checked={consents.personalization}
            onChange={() => handleConsentChange('personalization')}
            palette={palette}
          />

          <ConsentToggle
            id="communications"
            label="Sanctuary Communications"
            description="Receive journey updates and sanctuary offers."
            checked={consents.communications}
            onChange={() => handleConsentChange('communications')}
            palette={palette}
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-4">
          <button
            onClick={saveConsent}
            className="px-5 py-3 rounded-lg font-medium"
            style={{
              backgroundColor: palette.primary,
              color: palette.background,
            }}
          >
            Save Sanctuary Preferences
          </button>

          <button
            onClick={() =>
              setConsents({
                essential: true,
                analytics: false,
                emotional: false,
                personalization: false,
                communications: false,
              })
            }
            className="px-5 py-3 rounded-lg border font-medium"
            style={{
              borderColor: palette.primary,
              color: palette.primary,
            }}
          >
            Minimal Sanctuary Mode
          </button>
        </div>
      </div>
    </CalmSection>
  );
};

const ConsentToggle: React.FC<ConsentToggleProps> = ({
  id,
  label,
  description,
  checked,
  onChange,
  palette,
}) => (
  <div
    className="p-4 rounded-lg"
    style={{ backgroundColor: `${palette.primary}10` }}
  >
    <div className="flex items-start">
      <div className="flex items-center h-5">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="w-4 h-4 rounded focus:outline-none focus:ring-2 focus:ring-offset-1"
          style={{
            backgroundColor: checked ? palette.primary : palette.background,
            borderColor: palette.primary,
          }}
        />
      </div>
      <div className="ml-3 text-sm">
        <label htmlFor={id} className="font-medium cursor-pointer">
          {label}
        </label>
        <p className="mt-1">{description}</p>
      </div>
    </div>
  </div>
);

export default ConsentManager;
