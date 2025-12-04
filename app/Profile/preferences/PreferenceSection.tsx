// app/Profile/preferences/PreferenceSection.tsx
'use client';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { applyToneSofteners } from '@/lib/emotional/tone';

// Local type definitions for preference structures
export interface PreferenceFieldStruct {
  name: string;
  label: string;
  type: 'select' | 'tags' | 'slider' | 'text';
  defaultValue?: string | number | string[];
  options?: string[];
  min?: number;
  max?: number;
  labels?: string[];
}

export interface PreferenceSectionStruct {
  title: string;
  description: string;
  fields: PreferenceFieldStruct[];
}

export interface PreferenceSectionProps {
  section: PreferenceSectionStruct;
  cognitiveLoad: number;
}

// Convert cognitive load → ToneProfile (required by applyToneSofteners)
const toneProfileFromLoad = (load: number) =>
  ({
    softness: Math.min(1, Math.max(0, 0.3 + load / 200)),
    reassuranceBias: Math.min(1, Math.max(0, 0.4 + load / 250)),
    voice: 'GENTLE',
  } as any);

export default function PreferenceSection({
  section,
  cognitiveLoad,
}: PreferenceSectionProps) {
  const { isDyslexic } = useDyslexiaFont();

  const toneProfile = toneProfileFromLoad(cognitiveLoad);

  const soften = (text: string) => applyToneSofteners(text, toneProfile);

  return (
    <div className="border border-soft-gray-200 rounded-xl overflow-hidden">
      <div className="bg-soft-gray-50 p-4 border-b border-soft-gray-200">
        <h2 className={`font-gentle ${isDyslexic ? 'font-dyslexia' : ''}`}>
          {soften(section.title)}
        </h2>
        <p className="text-soft-gray text-sm mt-1">
          {soften(section.description)}
        </p>
      </div>

      <div className="p-4 sm:p-6 space-y-6">
        {section.fields.map((field: PreferenceFieldStruct, index: number) => {
          const labelClass = isDyslexic ? 'font-dyslexia' : 'font-sans';

          // SELECT FIELD
          if (field.type === 'select') {
            return (
              <div key={index} className="space-y-3">
                <label htmlFor={field.name} className={`block ${labelClass}`}>
                  {soften(field.label)}
                </label>

                <select
                  id={field.name}
                  name={field.name}
                  defaultValue={field.defaultValue ?? ''}
                  className={`w-full p-3 rounded-lg border border-soft-gray-300 ${
                    isDyslexic ? 'font-dyslexia' : ''
                  }`}
                >
                  {(field.options || []).map((opt: string, i: number) => (
                    <option key={i} value={opt}>
                      {soften(opt)}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          // TAGS FIELD
          if (field.type === 'tags') {
            const selected: string[] = Array.isArray(field.defaultValue)
              ? field.defaultValue
              : [];

            return (
              <div key={index} className="space-y-3">
                <p className={`block ${labelClass}`}>{soften(field.label)}</p>

                <div className="flex flex-wrap gap-2">
                  {(field.options || []).map((opt: string, i: number) => {
                    const id = `${field.name}-${i}`;
                    const isChecked = selected.includes(opt);

                    return (
                      <label
                        key={id}
                        htmlFor={id}
                        className={`inline-flex items-center px-3 py-1 rounded-full border text-sm cursor-pointer ${
                          isChecked
                            ? 'bg-soft-accent text-white border-soft-accent'
                            : 'bg-white text-soft-gray-800 border-soft-gray-300'
                        } ${isDyslexic ? 'font-dyslexia' : ''}`}
                      >
                        <input
                          id={id}
                          type="checkbox"
                          name={field.name}
                          value={opt}
                          defaultChecked={isChecked}
                          className="sr-only"
                        />
                        <span>{soften(opt)}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          }

          // SLIDER FIELD
          if (field.type === 'slider') {
            const min = field.min ?? 1;
            const max = field.max ?? 5;
            const defaultVal =
              typeof field.defaultValue === 'number'
                ? field.defaultValue
                : Math.round((min + max) / 2);

            const labelIndex = Math.min(
              Math.max(defaultVal - 1, 0),
              (field.labels?.length || 1) - 1
            );
            const label =
              (field.labels && field.labels[labelIndex]) ?? String(defaultVal);

            return (
              <div key={index} className="space-y-3">
                <label htmlFor={field.name} className={`block ${labelClass}`}>
                  {soften(field.label)}
                </label>

                <input
                  type="range"
                  id={field.name}
                  name={field.name}
                  min={min}
                  max={max}
                  defaultValue={defaultVal}
                  className="w-full"
                />

                <div className="text-center text-soft-gray">
                  {soften(label)}
                </div>
              </div>
            );
          }

          // TEXT INPUT (default)
          return (
            <div key={index} className="space-y-3">
              <label htmlFor={field.name} className={`block ${labelClass}`}>
                {soften(field.label)}
              </label>

              <input
                type="text"
                id={field.name}
                name={field.name}
                defaultValue={String(field.defaultValue ?? '')}
                className={`w-full p-3 rounded-lg border border-soft-gray-300 ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
