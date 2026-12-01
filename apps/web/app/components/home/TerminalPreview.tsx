"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const FINAL_TERMINAL_STEP = 4;
const terminalDelays = [1500, 1200, 800, 1000, 10000] as const;

export function getTerminalDelay(step: number): number {
  return terminalDelays[step] ?? terminalDelays[0];
}

export function advanceTerminalStep(step: number): number {
  return step < FINAL_TERMINAL_STEP ? step + 1 : 0;
}

export function TerminalPreview() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(terminalRef, { amount: 0.35 });
  const shouldReduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  const activeStep = shouldReduceMotion ? FINAL_TERMINAL_STEP : step;

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return;

    const timer = window.setTimeout(() => {
      setStep((currentStep) => advanceTerminalStep(currentStep));
    }, getTerminalDelay(activeStep));

    return () => window.clearTimeout(timer);
  }, [activeStep, isInView, shouldReduceMotion]);

  return (
    <div
      ref={terminalRef}
      role="img"
      aria-label="Deployment pipeline terminal"
      className="relative min-h-44 overflow-hidden rounded-lg border border-border bg-card p-5 font-mono text-xs text-card-foreground shadow-lg shadow-black/15 sm:p-6"
    >
      <div className="space-y-2">
        <p className="text-tertiary">λ main: ~/projects/portfolio</p>
        <p className="text-foreground">
          $ terraform plan
          {activeStep === 0 && !shouldReduceMotion && (
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-tertiary align-middle"
            />
          )}
        </p>

        {activeStep >= 2 && (
          <p className="text-muted-foreground"># Refreshing state...</p>
        )}
        {activeStep >= 3 && (
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-primary"
          >
            Plan: 12 to add, 0 to change, 0 to destroy.
          </motion.p>
        )}
        {activeStep >= 4 && (
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 pt-2 text-foreground"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-tertiary"
            />
            Infrastructure synced successfully.
          </motion.p>
        )}
      </div>
    </div>
  );
}
