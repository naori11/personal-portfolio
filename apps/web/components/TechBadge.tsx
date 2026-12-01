"use client";

import { GraphIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import {
  getTechBadgeMeta,
  type TechBadgeVariant,
  type TechIconSpec,
} from "../lib/tech-badges";

interface TechBadgeProps {
  tech: string;
  variant?: TechBadgeVariant;
  className?: string;
}

function TechIcon({ spec }: { spec: TechIconSpec }) {
  if (spec.kind === "none") {
    return null;
  }

  if (spec.kind === "networking") {
    return (
      <GraphIcon
        weight="bold"
        aria-hidden="true"
        className={cn("size-3.5 shrink-0", spec.colorClass)}
      />
    );
  }

  if (spec.kind === "azure") {
    return (
      <svg
        viewBox="0 0 256 242"
        fill="currentColor"
        aria-hidden="true"
        className={cn("size-3.5 shrink-0", spec.colorClass)}
      >
        <path d="M85.3432536,0.00290931225 L161.095926,0.00290931225 L82.4572158,233.000999 C80.7999506,237.910266 76.1963409,241.216897 71.0148908,241.216897 L12.0605874,241.216897 C8.17631708,241.216897 4.52963465,239.346777 2.26398956,236.191716 C-0.00165554136,233.036655 -0.608845705,228.983428 0.632808896,225.302959 L73.8980192,8.2188071 C75.5546242,3.30737742 80.1599649,0 85.3432536,0 L85.3432536,0.00290931225 Z" />
        <path d="M195.422901,156.282432 L75.2973984,156.282432 C73.0119231,156.279908 70.9577304,157.676287 70.1192383,159.802395 C69.2807461,161.928503 69.8287946,164.351151 71.5007459,165.909349 L148.690618,237.955558 C150.937998,240.051977 153.897138,241.216897 156.970521,241.216897 L224.990241,241.216897 L195.422901,156.282432 Z" />
        <path d="M182.098251,8.20716985 C180.443985,3.30365177 175.845517,0.00290931225 170.670472,0.00290931225 L86.2451404,0.00290931225 C91.4198966,0.00290931225 96.0178956,3.30421162 97.6729189,8.20716985 L170.941039,225.30005 C172.18363,228.981191 171.576996,233.035501 169.311351,236.191716 C167.045705,239.34793 163.398467,241.219806 159.51326,241.219806 L243.941501,241.219806 C247.826196,241.219806 251.472566,239.346605 253.737531,236.190534 C256.002496,233.034464 256.608798,228.980705 255.366371,225.30005 L182.098251,8.20716985 Z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", spec.colorClass)}
    >
      <path d={spec.path} />
    </svg>
  );
}

/**
 * Uniform neutral tech tag pill paired with a theme-accessible colored brand SVG icon.
 */
export function TechBadge({
  tech,
  variant = "secondary",
  className,
}: TechBadgeProps) {
  const { icon } = getTechBadgeMeta(tech);

  return (
    <Badge
      variant={variant}
      className={cn(
        "h-auto gap-1.5 border border-border px-2.5 py-1 font-mono text-xs [&>svg]:size-3.5!",
        variant === "secondary"
          ? "bg-secondary text-secondary-foreground"
          : "bg-background/90 text-foreground",
        className,
      )}
    >
      <TechIcon spec={icon} />
      <span>{tech}</span>
    </Badge>
  );
}
