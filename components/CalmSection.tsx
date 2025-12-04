// components/CalmSection.tsx

import React from "react";
import BaseCalmSection from "@/components/ui/CalmSection";

export type CalmSectionProps = React.ComponentProps<typeof BaseCalmSection>;

/**
 * Thin wrapper so pages can import from "@/components/CalmSection"
 * while the real implementation lives in "@/components/ui/CalmSection".
 */
export default function CalmSection(props: CalmSectionProps) {
  return <BaseCalmSection {...props} />;
}
