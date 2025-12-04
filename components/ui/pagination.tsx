'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export type PaginationProps = React.HTMLAttributes<HTMLElement>;
export type PaginationContentProps = React.HTMLAttributes<HTMLUListElement>;
export type PaginationItemProps = React.LiHTMLAttributes<HTMLLIElement>;

export interface PaginationLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  isActive?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  className,
  ...props
}) => (
  <nav
    aria-label="pagination"
    className={cn('flex items-center justify-center', className)}
    {...props}
  />
);

export const PaginationContent: React.FC<PaginationContentProps> = ({
  className,
  ...props
}) => (
  <ul
    className={cn('flex flex-row items-center gap-1 text-sm', className)}
    {...props}
  />
);

export const PaginationItem: React.FC<PaginationItemProps> = ({
  className,
  ...props
}) => (
  <li className={cn('inline-flex items-center', className)} {...props} />
);

export const PaginationLink = React.forwardRef<
  HTMLAnchorElement,
  PaginationLinkProps
>(({ className, isActive, ...props }, ref) => {
  return (
    <a
      ref={ref}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border px-2 text-xs font-medium',
        'bg-background hover:bg-muted',
        isActive && 'bg-primary text-primary-foreground hover:bg-primary/90',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
});

PaginationLink.displayName = 'PaginationLink';

export const PaginationPrevious: React.FC<PaginationLinkProps> = (props) => (
  <PaginationItem>
    <PaginationLink aria-label="Go to previous page" {...props} />
  </PaginationItem>
);

export const PaginationNext: React.FC<PaginationLinkProps> = (props) => (
  <PaginationItem>
    <PaginationLink aria-label="Go to next page" {...props} />
  </PaginationItem>
);

export default Pagination;
