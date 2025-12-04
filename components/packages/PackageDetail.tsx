// components/packages/PackageDetail.tsx
import type { ComponentType } from 'react';
import type { Package } from '@/types/holiday';
import { EmotionalCard as RawEmotionalCard, CalmSection as RawCalmSection } from '@/components/ui';
import { BookingForm } from './BookingForm';
import { VoiceBookButton } from './VoiceBookButton';

// Relax TS on EmotionalCard / CalmSection props – runtime still receives full props
const EmotionalCard = RawEmotionalCard as ComponentType<any>;
const CalmSection = RawCalmSection as ComponentType<any>;

interface PackageDetailProps {
  packageData: Package;
  palette: {
    primary: string;
    secondary: string;
    background: string;
  };
  resonanceLevel: number;
  isVoiceActive: boolean;
}

export const PackageDetail = ({
  packageData,
  palette,
  resonanceLevel,
  isVoiceActive,
}: PackageDetailProps) => {
  const { destination, description, itinerary, inclusions, price, tags } = packageData;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <EmotionalCard resonance={resonanceLevel}>
            <h1 className="text-3xl font-calm mb-2">{destination}</h1>
            <p className="mb-4 opacity-90">{description}</p>

            <div className="flex flex-wrap gap-2 mt-4">
              {tags?.map((tag: string) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-sm"
                  style={{
                    backgroundColor: `${palette.primary}20`,
                    color: palette.primary,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </EmotionalCard>

          <EmotionalCard
            resonance={resonanceLevel}
            className="mt-6"
            id="itinerary-section"
          >
            <h2 className="text-2xl font-calm mb-4">Journey Path</h2>
            <ul className="space-y-3">
              {itinerary.map(
                (
                  item: { title: string; description?: string },
                  index: number,
                ) => (
                  <li key={index} className="flex">
                    <div
                      className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-3"
                      style={{ backgroundColor: palette.primary }}
                    >
                      <span className="text-white">{index + 1}</span>
                    </div>
                    <div>
                      <h3 className="font-medium">{item.title}</h3>
                      <p className="text-sm opacity-80">{item.description}</p>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </EmotionalCard>
        </div>

        <div>
          <EmotionalCard
            resonance={resonanceLevel}
            className="sticky top-4"
            id="pricing-section"
          >
            <div className="mb-6">
              <h2 className="text-2xl font-calm mb-2">Sanctuary Pricing</h2>
              <div
                className="text-3xl font-light"
                style={{ color: palette.primary }}
              >
                {price.currency} {price.amount.toLocaleString()}
              </div>
              <p className="text-sm mt-1 opacity-75">
                per person, all sanctuaries included
              </p>
            </div>

            <div className="mb-6">
              <h3 className="font-medium mb-2">Included Sanctuaries</h3>
              <ul className="space-y-1 text-sm">
                {inclusions.map((item: string, index: number) => (
                  <li key={index} className="flex items-start">
                    <span
                      className="mr-2"
                      style={{ color: palette.primary }}
                    >
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {isVoiceActive ? (
              <VoiceBookButton packageData={packageData} palette={palette} />
            ) : (
              <BookingForm
                packageId={packageData.id}
                price={price}
                palette={palette}
              />
            )}
          </EmotionalCard>
        </div>
      </div>

      <CalmSection resonance={resonanceLevel} className="p-6">
        <h2 className="text-xl font-calm mb-4">Emotional Resonance Notes</h2>
        <p>
          This sanctuary is particularly resonant with travelers seeking{' '}
          {tags?.join(', ')}. The journey path is designed to gently unfold,
          allowing space for reflection and connection with each location&apos;s
          unique atmosphere.
        </p>
      </CalmSection>
    </div>
  );
};

export default PackageDetail;
