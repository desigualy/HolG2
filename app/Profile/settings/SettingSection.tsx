// app/Profile/settings/SettingSection.tsx
'use client';

import React from 'react';

export type SettingFieldType = 'number' | 'text' | 'select' | 'toggle' | 'slider';

export interface SettingField {
  name: string;
  label: string;
  type: SettingFieldType;
  defaultValue?: any;
  options?: string[];
  min?: number;
  max?: number;
  labels?: string[];
}

export interface SettingSectionStruct {
  title: string;
  description: string;
  fields: SettingField[];
}

export interface SettingSectionProps {
  section: SettingSectionStruct;
  cognitiveLoad: number;
}

const SettingSection: React.FC<SettingSectionProps> = ({
  section,
  cognitiveLoad,
}) => {
  return (
    <section className="space-y-4 rounded-xl border border-soft-gray-200 bg-soft-surface p-4 sm:p-6">
      <header>
        <h3 className="text-base font-semibold text-soft-foreground">
          {section.title}
        </h3>
        <p className="mt-1 text-xs text-soft-muted">
          {section.description}
        </p>
      </header>

      <div className="space-y-4">
        {section.fields.map((field) => {
          const id = `settings-${field.name}`;

          switch (field.type) {
            case 'text':
              return (
                <div key={field.name} className="flex flex-col gap-1">
                  <label
                    htmlFor={id}
                    className="text-xs font-medium text-soft-foreground"
                  >
                    {field.label}
                  </label>
                  <input
                    id={id}
                    name={field.name}
                    type="text"
                    defaultValue={field.defaultValue ?? ''}
                    className="soft-input"
                  />
                </div>
              );

            case 'number':
              return (
                <div key={field.name} className="flex flex-col gap-1">
                  <label
                    htmlFor={id}
                    className="text-xs font-medium text-soft-foreground"
                  >
                    {field.label}
                  </label>
                  <input
                    id={id}
                    name={field.name}
                    type="number"
                    defaultValue={field.defaultValue ?? ''}
                    className="soft-input"
                  />
                </div>
              );

            case 'select':
              return (
                <div key={field.name} className="flex flex-col gap-1">
                  <label
                    htmlFor={id}
                    className="text-xs font-medium text-soft-foreground"
                  >
                    {field.label}
                  </label>
                  <select
                    id={id}
                    name={field.name}
                    defaultValue={field.defaultValue}
                    className="soft-input"
                  >
                    {(field.options || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              );

            case 'toggle':
              return (
                <div
                  key={field.name}
                  className="flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-medium text-soft-foreground">
                      {field.label}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    name={field.name}
                    defaultChecked={Boolean(field.defaultValue)}
                    className="soft-toggle"
                  />
                </div>
              );

            case 'slider':
              return (
                <div key={field.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-soft-foreground">
                      {field.label}
                    </label>
                    {typeof field.defaultValue === 'number' && (
                      <span className="text-[10px] text-soft-muted">
                        {field.defaultValue}
                      </span>
                    )}
                  </div>
                  <input
                    type="range"
                    name={field.name}
                    min={field.min ?? 0}
                    max={field.max ?? 10}
                    defaultValue={field.defaultValue ?? field.min ?? 0}
                    className="soft-slider"
                  />
                  {field.labels && (
                    <div className="mt-1 flex justify-between text-[10px] text-soft-muted">
                      {field.labels.map((label) => (
                        <span key={label}>{label}</span>
                      ))}
                    </div>
                  )}
                </div>
              );

            default:
              return null;
          }
        })}
      </div>
    </section>
  );
};

export default SettingSection;
