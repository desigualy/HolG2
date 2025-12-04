import React from 'react';

export interface PackageCheckoutProps {
  total: string;
}

const PackageCheckout: React.FC<PackageCheckoutProps> = ({ total }) => {
  return (
    <section className="space-y-2 rounded-xl border border-zinc-800 bg-black/80 p-3 text-xs text-zinc-100">
      <p className="text-sm font-semibold">Package checkout</p>
      <p className="text-emerald-300 font-semibold">Total: {total}</p>
      <button className="rounded-md bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-emerald-500">
        Complete booking
      </button>
    </section>
  );
};

export default PackageCheckout;
