"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { easings } from "../lib/motion";
import {
  INTRO_BOOT_COPY,
  INTRO_EXIT_DURATION_S,
  INTRO_SKIP_EXIT_DURATION_S,
  INTRO_TIMINGS,
  clearPendingIntroFlag,
  markLaunchLoaderSeen,
  shouldShowLaunchLoader,
} from "./launch-loader-state";

type LoaderPhase = "idle" | "active" | "exiting";
type BootStep = 0 | 1 | 2 | 3;

const STEP_PROGRESS: Record<BootStep, number> = {
  0: 0.22,
  1: 0.52,
  2: 0.8,
  3: 1,
};

const BOOT_CHECKS = [
  { step: 1, text: INTRO_BOOT_COPY.runtimeCheck },
  { step: 2, text: INTRO_BOOT_COPY.moduleCheck },
] as const;

const curtainVariants: Variants = {
  initial: { opacity: 1, y: 0 },
  animate: { opacity: 1, y: 0 },
  exit: (durationS: number) => ({
    y: "-100%",
    opacity: 0.98,
    pointerEvents: "none",
    transition: {
      duration: durationS,
      ease: easings.easeOutExpo,
    },
  }),
};

const cardVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: easings.easeOutExpo },
  },
  exit: (durationS: number) => ({
    opacity: 0,
    y: -16,
    transition: {
      duration: Math.min(0.24, durationS),
      ease: easings.easeOutExpo,
    },
  }),
};

export function LaunchLoader() {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<LoaderPhase>("idle");
  const [step, setStep] = useState<BootStep>(0);
  const [exitDurationS, setExitDurationS] = useState<number>(
    INTRO_EXIT_DURATION_S,
  );

  const hasStartedRef = useRef(false);
  const isExitingRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const previousOverflowRef = useRef<string>("");
  const overflowLockedRef = useRef(false);

  const clearScheduledTimers = useCallback(() => {
    for (const timerId of timersRef.current) {
      window.clearTimeout(timerId);
    }
    timersRef.current = [];
  }, []);

  const restoreScroll = useCallback(() => {
    if (!overflowLockedRef.current || typeof document === "undefined") return;
    document.documentElement.style.overflow = previousOverflowRef.current;
    overflowLockedRef.current = false;
  }, []);

  const beginExit = useCallback(
    (durationS: number) => {
      if (isExitingRef.current) return;
      isExitingRef.current = true;
      clearScheduledTimers();
      setExitDurationS(durationS);
      setPhase((current) => (current === "active" ? "exiting" : current));

      const cleanupTimer = window.setTimeout(
        () => {
          restoreScroll();
          setPhase("idle");
        },
        Math.round(durationS * 1000) + 60,
      );
      timersRef.current.push(cleanupTimer);
    },
    [clearScheduledTimers, restoreScroll],
  );

  useEffect(() => {
    const reduced = Boolean(shouldReduceMotion);
    if (reduced) {
      hasStartedRef.current = false;
      isExitingRef.current = false;
      clearPendingIntroFlag();
      clearScheduledTimers();
      restoreScroll();
      setPhase("idle");
      return;
    }

    if (!hasStartedRef.current && !shouldShowLaunchLoader(false)) {
      clearPendingIntroFlag();
      setPhase("idle");
      return;
    }

    hasStartedRef.current = true;
    markLaunchLoaderSeen();

    if (!overflowLockedRef.current) {
      previousOverflowRef.current = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      overflowLockedRef.current = true;
    }

    isExitingRef.current = false;
    setStep(0);
    setExitDurationS(INTRO_EXIT_DURATION_S);
    setPhase("active");

    const rafId = window.requestAnimationFrame(() => {
      clearPendingIntroFlag();
    });

    timersRef.current = [
      window.setTimeout(() => setStep(1), INTRO_TIMINGS.runtimeMs),
      window.setTimeout(() => setStep(2), INTRO_TIMINGS.modulesMs),
      window.setTimeout(() => setStep(3), INTRO_TIMINGS.readyMs),
      window.setTimeout(
        () => beginExit(INTRO_EXIT_DURATION_S),
        INTRO_TIMINGS.exitMs,
      ),
    ];

    return () => {
      window.cancelAnimationFrame(rafId);
      clearScheduledTimers();
      clearPendingIntroFlag();
      restoreScroll();
    };
  }, [beginExit, clearScheduledTimers, restoreScroll, shouldReduceMotion]);

  useEffect(() => {
    if (phase !== "active") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        beginExit(INTRO_SKIP_EXIT_DURATION_S);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [beginExit, phase]);

  const handleExitComplete = () => {
    clearScheduledTimers();
    restoreScroll();
    setPhase("idle");
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      beginExit(INTRO_SKIP_EXIT_DURATION_S);
    }
  };

  if (phase === "idle") {
    return null;
  }

  return (
    <AnimatePresence custom={exitDurationS} onExitComplete={handleExitComplete}>
      {phase === "active" && (
        <motion.div
          key="launch-loader"
          role="region"
          aria-label="Site launch sequence"
          variants={curtainVariants}
          custom={exitDurationS}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={handleBackdropClick}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-background px-4"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:28px_28px]"
          />

          <motion.div
            variants={cardVariants}
            custom={exitDurationS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative w-full max-w-lg overflow-hidden rounded-lg border border-border bg-card shadow-lg shadow-black/20"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-2 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="font-heading text-xs font-black tracking-tight text-primary uppercase sm:text-sm">
                  JUVAN.TECH
                </span>
                <span aria-hidden="true" className="text-border select-none">
                  /
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  session-init
                </span>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => beginExit(INTRO_SKIP_EXIT_DURATION_S)}
                aria-label="Skip launch animation"
                className="min-h-11 min-w-11 gap-1.5 px-2.5 font-mono text-xs text-muted-foreground hover:text-foreground"
              >
                <span>Skip</span>
                <span
                  aria-hidden="true"
                  className="hidden rounded border border-border px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground sm:inline-block"
                >
                  Esc
                </span>
                <XIcon className="size-3.5 sm:hidden" aria-hidden="true" />
              </Button>
            </div>

            <div
              role="status"
              aria-live="polite"
              aria-atomic="false"
              className="min-h-48 space-y-2.5 p-5 font-mono text-xs sm:min-h-52 sm:p-6 sm:text-sm"
            >
              <p className="text-tertiary">λ ~/juvan.tech</p>

              <p className="text-foreground">
                {INTRO_BOOT_COPY.command}
                {step === 0 && (
                  <span
                    aria-hidden="true"
                    className="ml-1.5 inline-block h-3.5 w-1.5 animate-pulse bg-tertiary align-middle"
                  />
                )}
              </p>

              {BOOT_CHECKS.map(
                (check) =>
                  step >= check.step && (
                    <motion.p
                      key={check.step}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: easings.easeOutExpo }}
                      className="flex items-center gap-2 text-muted-foreground"
                    >
                      <span className="text-tertiary">[ok]</span>
                      <span>{check.text}</span>
                    </motion.p>
                  ),
              )}

              {step >= 3 && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: easings.easeOutExpo }}
                  className="flex items-center gap-2 pt-1.5 text-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-tertiary"
                  />
                  <span>{INTRO_BOOT_COPY.readyStatus}</span>
                </motion.p>
              )}
            </div>

            <div aria-hidden="true" className="h-0.5 w-full bg-border/60">
              <motion.div
                className="h-full w-full origin-left bg-primary"
                initial={{ scaleX: 0.08 }}
                animate={{ scaleX: STEP_PROGRESS[step] }}
                transition={{ duration: 0.34, ease: easings.easeOutExpo }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
