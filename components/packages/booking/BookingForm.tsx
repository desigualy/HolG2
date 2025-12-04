// components/packages/booking/BookingForm.tsx
import { useState, useEffect } from 'react';
import type { ComponentType } from 'react';
import type { Package } from '@/types/holiday';
import { EmotionalCard as RawEmotionalCard } from '@/components/ui';
import RawVoiceInput from '@/components/voice';

interface BookingFormProps {
  packageData: Package;
  initialData: any;
  onSubmit: (data: any) => void;
  palette: {
    primary: string;
    background: string;
  };
  resonanceLevel: number;
  isVoiceActive: boolean;
}

// Relax components so BookingForm can pass custom props
const EmotionalCard = RawEmotionalCard as ComponentType<any>;
const VoiceInput = RawVoiceInput as ComponentType<any>;

export const BookingForm = ({
  packageData,
  initialData,
  onSubmit,
  palette,
  resonanceLevel,
  isVoiceActive
}: BookingFormProps) => {
  const [formData, setFormData] = useState<{
    travelers: number;
    travelerInfo: { name: string; email: string }[];
  }>({
    travelers: initialData?.travelers || 1,
    travelerInfo:
      initialData?.travelerInfo ||
      Array(initialData?.travelers || 1).fill({ name: '', email: '' })
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (formData.travelerInfo.length < formData.travelers) {
      const newTravelerInfo = [...formData.travelerInfo];
      while (newTravelerInfo.length < formData.travelers) {
        newTravelerInfo.push({ name: '', email: '' });
      }
      setFormData({ ...formData, travelerInfo: newTravelerInfo });
    }
  }, [formData.travelers, formData.travelerInfo]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    formData.travelerInfo
      .slice(0, formData.travelers)
      .forEach((traveler: { name: string; email: string }, index: number) => {
        if (!traveler.name.trim()) {
          newErrors[`name-${index}`] = 'Name is required';
        }

        if (!traveler.email.match(/^\S+@\S+\.\S+$/)) {
          newErrors[`email-${index}`] = 'Valid email required';
        }
      });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        travelers: formData.travelers,
        travelerInfo: formData.travelerInfo.slice(0, formData.travelers)
      });
    }
  };

  const handleTravelerChange = (
    index: number,
    field: 'name' | 'email',
    value: string
  ) => {
    const newTravelerInfo = [...formData.travelerInfo];
    newTravelerInfo[index] = { ...newTravelerInfo[index], [field]: value };
    setFormData({ ...formData, travelerInfo: newTravelerInfo });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <EmotionalCard resonance={resonanceLevel}>
        <h2 className="text-xl font-calm mb-4">Traveler Sanctuary</h2>

        <div className="mb-6">
          <label className="block mb-3 font-medium">Number of Travelers</label>
          <div className="flex items-center max-w-[200px]">
            <button
              type="button"
              onClick={() =>
                setFormData({
                  ...formData,
                  travelers: Math.max(1, formData.travelers - 1)
                })
              }
              disabled={formData.travelers <= 1}
              className="px-4 py-2 rounded-l-lg border"
              style={{
                backgroundColor:
                  formData.travelers > 1
                    ? palette.background
                    : `${palette.background}80`,
                borderColor: palette.primary
              }}
              aria-label="Decrease traveler count"
            >
              -
            </button>

            <input
              type="number"
              min={1}
              max={10}
              value={formData.travelers}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  travelers: Math.max(
                    1,
                    Math.min(10, parseInt(e.target.value || '1', 10) || 1)
                  )
                })
              }
              className="w-full text-center py-2 border-t border-b"
              style={{
                borderColor: palette.primary,
                backgroundColor: palette.background
              }}
              aria-label="Number of travelers"
            />

            <button
              type="button"
              onClick={() =>
                setFormData({
                  ...formData,
                  travelers: Math.min(10, formData.travelers + 1)
                })
              }
              disabled={formData.travelers >= 10}
              className="px-4 py-2 rounded-r-lg border"
              style={{
                backgroundColor:
                  formData.travelers < 10
                    ? palette.background
                    : `${palette.background}80`,
                borderColor: palette.primary
              }}
              aria-label="Increase traveler count"
            >
              +
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {Array.from({ length: formData.travelers }).map((_, index) => (
            <div
              key={index}
              className="p-4 rounded-lg"
              style={{ backgroundColor: `${palette.primary}08` }}
            >
              <h3 className="font-medium mb-3">Traveler {index + 1}</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block mb-2 text-sm">Full Name</label>
                  {isVoiceActive ? (
                    <VoiceInput
                      onResult={(result: string) =>
                        handleTravelerChange(index, 'name', result)
                      }
                      value={formData.travelerInfo[index]?.name || ''}
                      placeholder="Spoken name"
                      ariaLabel={`Traveler ${index + 1} name`}
                    />
                  ) : (
                    <input
                      type="text"
                      placeholder="Full name"
                      value={formData.travelerInfo[index]?.name || ''}
                      onChange={(e) =>
                        handleTravelerChange(index, 'name', e.target.value)
                      }
                      className={`w-full p-2 rounded-lg ${
                        errors[`name-${index}`]
                          ? 'border-rose-400'
                          : 'border-gray-300'
                      }`}
                      style={{
                        backgroundColor: palette.background,
                        borderColor: errors[`name-${index}`]
                          ? palette.primary
                          : undefined
                      }}
                      aria-invalid={!!errors[`name-${index}`]}
                      aria-describedby={
                        errors[`name-${index}`]
                          ? `name-error-${index}`
                          : undefined
                      }
                    />
                  )}

                  {errors[`name-${index}`] && (
                    <p
                      className="mt-1 text-sm"
                      id={`name-error-${index}`}
                      style={{ color: palette.primary }}
                    >
                      {errors[`name-${index}`]}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block mb-2 text-sm">Email</label>
                  <input
                    type="email"
                    placeholder="contact@example.com"
                    value={formData.travelerInfo[index]?.email || ''}
                    onChange={(e) =>
                      handleTravelerChange(index, 'email', e.target.value)
                    }
                    className={`w-full p-2 rounded-lg ${
                      errors[`email-${index}`]
                        ? 'border-rose-400'
                        : 'border-gray-300'
                    }`}
                    style={{
                      backgroundColor: palette.background,
                      borderColor: errors[`email-${index}`]
                        ? palette.primary
                        : undefined
                    }}
                    aria-invalid={!!errors[`email-${index}`]}
                    aria-describedby={
                      errors[`email-${index}`]
                        ? `email-error-${index}`
                        : undefined
                    }
                  />

                  {errors[`email-${index}`] && (
                    <p
                      className="mt-1 text-sm"
                      id={`email-error-${index}`}
                      style={{ color: palette.primary }}
                    >
                      {errors[`email-${index}`]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </EmotionalCard>

      <div className="text-right">
        <button
          type="submit"
          className="px-6 py-3 rounded-lg font-medium"
          style={{
            backgroundColor: palette.primary,
            color: palette.background
          }}
        >
          Continue to Protection
        </button>
      </div>
    </form>
  );
};

export default BookingForm;
