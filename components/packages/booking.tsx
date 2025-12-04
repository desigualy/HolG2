import React from 'react';

export interface PackageBookingProps {
  name: string;
  price: string;
}

const PackageBooking: React.FC<PackageBookingProps> = ({ name, price }) => {
  return (
    <div className="space-y-1 rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-100">
      <p className="text-sm font-semibold">{name}</p>
      <p className="text-emerald-300 font-semibold">{price}</p>
    </div>
  );
};

export default PackageBooking;
