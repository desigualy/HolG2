// components/ui/GentleTitle.tsx
import React from 'react';

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
type HeadingTag = `h${HeadingLevel}`;

interface GentleTitleProps {
  children: React.ReactNode;
  level?: HeadingLevel;
  className?: string;
}

const GentleTitle: React.FC<GentleTitleProps> = ({
  children,
  level = 1,
  className,
}) => {
  // Clamp level to valid heading range 1–6
  const safeLevel: HeadingLevel = Math.min(6, Math.max(1, level)) as HeadingLevel;
  const Tag: HeadingTag = `h${safeLevel}` as HeadingTag;

  return <Tag className={className}>{children}</Tag>;
};

export default GentleTitle;
