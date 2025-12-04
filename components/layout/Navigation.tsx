// components/layout/Navigation.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface NavItem {
  href: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/destinations', label: 'Destinations' },
  { href: '/forum', label: 'Forum' },
  { href: '/group-trips', label: 'Group Trips' },
];

const Navigation: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Simple mobile breakpoint detection
  useEffect(() => {
    const handleResize = () => {
      if (typeof window === 'undefined') return;
      setIsMobile(window.innerWidth <= 768);
    };

    handleResize(); // run once on mount
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="main-nav relative flex items-center justify-between gap-4">
      {/* Desktop navigation */}
      {!isMobile && (
        <div className="flex items-center gap-4">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link inline-flex items-center px-3 py-2 text-sm font-medium"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}

      {/* Mobile toggle + menu */}
      {isMobile && (
        <>
          <button
            type="button"
            className="mobile-menu-toggle inline-flex flex-col justify-center items-center p-2 rounded-md border border-slate-700/70 bg-slate-900/80 text-slate-100 shadow-sm"
            onClick={toggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            <span className="block w-6 h-0.5 bg-current mb-1 rounded" />
            <span className="block w-6 h-0.5 bg-current mb-1 rounded" />
            <span className="block w-6 h-0.5 bg-current rounded" />
          </button>

          {mobileMenuOpen && (
            <div className="mobile-menu absolute left-0 right-0 top-full mt-2 rounded-lg bg-slate-950/95 border border-slate-800/80 shadow-xl backdrop-blur-md">
              <div className="flex flex-col py-2">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="nav-link block px-4 py-2.5 text-sm text-slate-50 hover:bg-slate-800/80"
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </nav>
  );
};

export default Navigation;
