import React from 'react';

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: Breadcrumb[];
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  if (!items.length) return null;
  return (
    <nav className="text-[11px] text-zinc-400 mb-2">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center gap-1">
            {idx > 0 && <span className="text-zinc-600">/</span>}
            {item.href ? (
              <a href={item.href} className="hover:text-zinc-200">
                {item.label}
              </a>
            ) : (
              <span className="text-zinc-200">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
