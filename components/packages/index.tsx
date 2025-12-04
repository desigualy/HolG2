import React from 'react';
import PackageBooking from './booking';

export interface PackageSummary {
  id: string;
  name: string;
  price: string;
}

export interface PackagesListProps {
  items: PackageSummary[];
}

const PackagesList: React.FC<PackagesListProps> = ({ items }) => {
  if (!items.length) {
    return (
      <p className="text-xs text-zinc-400">
        No packages available for this search.
      </p>
    );
  }

  return (
    <div className="grid gap-2 text-xs md:grid-cols-2">
      {items.map((pkg) => (
        <PackageBooking key={pkg.id} name={pkg.name} price={pkg.price} />
      ))}
    </div>
  );
};

export default PackagesList;
