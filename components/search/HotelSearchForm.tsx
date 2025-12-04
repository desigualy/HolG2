// components/search/HotelSearchForm.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export interface HotelSearchValues {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export interface HotelSearchFormProps {
  onSubmit?: (values: HotelSearchValues) => void | Promise<void>;
  initialValues?: Partial<HotelSearchValues>;
  isLoading?: boolean;
}

const normalizeInitial = (
  initial?: Partial<HotelSearchValues>,
): HotelSearchValues => ({
  destination: initial?.destination ?? '',
  checkIn: initial?.checkIn ?? '',
  checkOut: initial?.checkOut ?? '',
  guests: initial?.guests ?? 2,
});

export const HotelSearchForm: React.FC<HotelSearchFormProps> = ({
  onSubmit,
  initialValues,
  isLoading = false,
}) => {
  const router = useRouter();
  const [values, setValues] = useState<HotelSearchValues>(
    normalizeInitial(initialValues),
  );
  const [submitting, setSubmitting] = useState(false);

  const effectiveLoading = isLoading || submitting;

  const updateField = <K extends keyof HotelSearchValues>(
    key: K,
    value: HotelSearchValues[K],
  ) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (
    event,
  ) => {
    event.preventDefault();
    if (effectiveLoading) return;

    setSubmitting(true);

    try {
      const payload: HotelSearchValues = {
        ...values,
        destination: values.destination.trim(),
      };

      if (onSubmit) {
        await onSubmit(payload);
      } else {
        const params = new URLSearchParams();
        if (payload.destination) params.set('destination', payload.destination);
        if (payload.checkIn) params.set('checkIn', payload.checkIn);
        if (payload.checkOut) params.set('checkOut', payload.checkOut);
        if (payload.guests) params.set('guests', String(payload.guests));

        router.push(`/Hotels/results?${params.toString()}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-md md:grid-cols-4"
      aria-label="Hotel search form"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 md:col-span-2">
        Destination
        <input
          type="text"
          value={values.destination}
          onChange={(e) => updateField('destination', e.target.value)}
          placeholder="City, region, or landmark"
          className="h-9 rounded-md border border-slate-300 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1 focus:ring-offset-amber-50"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
        Check-in
        <input
          type="date"
          value={values.checkIn}
          onChange={(e) => updateField('checkIn', e.target.value)}
          className="h-9 rounded-md border border-slate-300 px-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1 focus:ring-offset-amber-50"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
        Check-out
        <input
          type="date"
          value={values.checkOut}
          onChange={(e) => updateField('checkOut', e.target.value)}
          className="h-9 rounded-md border border-slate-300 px-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1 focus:ring-offset-amber-50"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
        Guests
        <input
          type="number"
          min={1}
          max={12}
          value={values.guests}
          onChange={(e) =>
            updateField('guests', Number(e.target.value) || 1)
          }
          className="h-9 rounded-md border border-slate-300 px-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1 focus:ring-offset-amber-50"
        />
      </label>

      <div className="flex flex-col justify-end gap-2 md:col-span-1">
        <button
          type="submit"
          disabled={effectiveLoading}
          className="inline-flex h-9 items-center justify-center rounded-md bg-amber-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-amber-300"
        >
          {effectiveLoading ? 'Searching…' : 'Search hotels'}
        </button>
        <p className="text-[0.7rem] text-slate-500">
          We&apos;ll keep results gentle by default — you can dial the energy up
          later.
        </p>
      </div>
    </form>
  );
};

export default HotelSearchForm;
