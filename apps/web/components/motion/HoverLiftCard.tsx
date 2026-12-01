"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { easings } from "../../lib/motion";

interface HoverLiftCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Subtle tactile hover elevation without blurry colored drop-shadow glows.
 */
export function HoverLiftCard({ children, className }: HoverLiftCardProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: easings.easeOutExpo }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
