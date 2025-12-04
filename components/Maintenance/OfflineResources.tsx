import React from 'react';

export interface OfflineResourcesProps {
  links: { label: string; href: string }[];
}

const OfflineResources: React.FC<OfflineResourcesProps> = ({ links }) => {
  if (!links.length) return null;

  return (
    <ul className="space-y-1 text-xs text-zinc-100">
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            className="text-emerald-300 hover:text-emerald-200 underline-offset-2 hover:underline"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
};

export default OfflineResources;
