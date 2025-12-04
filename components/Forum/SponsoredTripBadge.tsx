// components/Forum/SponsoredTripBadge.tsx
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faStar,
  faCrown,
  faBolt,
  faTag,
} from "@fortawesome/free-solid-svg-icons";

export interface SponsoredTripBadgeProps {
  label?: string;
  highlightLevel?: "standard" | "featured" | "premium";
  className?: string;
}

const levelIconMap: Record<NonNullable<SponsoredTripBadgeProps["highlightLevel"]>, any> = {
  standard: faTag,
  featured: faStar,
  premium: faCrown,
};

const levelColorMap: Record<NonNullable<SponsoredTripBadgeProps["highlightLevel"]>, string> = {
  standard: "bg-blue-600 text-white",
  featured: "bg-amber-500 text-gray-900",
  premium: "bg-purple-600 text-white",
};

export const SponsoredTripBadge: React.FC<SponsoredTripBadgeProps> = ({
  label = "Sponsored trip",
  highlightLevel = "featured",
  className = "",
}) => {
  const icon = levelIconMap[highlightLevel] ?? faBolt;
  const colorClasses = levelColorMap[highlightLevel] ?? "bg-amber-500 text-gray-900";

  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm",
        colorClasses,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={`${label} (${highlightLevel})`}
    >
      <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" />
      <span>{label}</span>
    </span>
  );
};

export default SponsoredTripBadge;
