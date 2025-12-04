
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface NavLinkProps {
  href: string;
  label: string;
  icon?: React.ReactNode;
  exact?: boolean;
}

export const NavLink: React.FC<NavLinkProps> = ({
  href,
  label,
  icon,
  exact,
}) => {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={[
        'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
        active
          ? 'bg-zinc-900 text-zinc-50 border border-zinc-700'
          : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60',
      ].join(' ')}
      aria-current={active ? 'page' : undefined}
    >
      {icon && <span className="text-lg" aria-hidden>{icon}</span>}
      <span>{label}</span>
    </Link>
  );
};

export default NavLink;
