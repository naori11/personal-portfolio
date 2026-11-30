"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { fadeInUp, staggerContainer, easings } from "../../../lib/motion";
import { heroStack } from "./home-content";
import { TerminalPreview } from "./TerminalPreview";
import { useTheme } from "../../../components/ThemeProvider";

interface HeroIntroProps {
  onOpenResume: (trigger: HTMLButtonElement) => void;
}

export function HeroIntro({ onOpenResume }: HeroIntroProps) {
  const { theme } = useTheme();

  return (
    <div className="relative isolate overflow-hidden px-4 pt-20 pb-12 sm:px-8 sm:pt-24 sm:pb-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] opacity-30 [background-image:radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10"
      >
        <motion.div variants={fadeInUp} className="lg:col-span-7">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Backend engineer / DevOps builder
          </p>
          <h1 className="max-w-4xl font-heading text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.02] tracking-tight text-foreground text-balance">
            Backend systems.{" "}
            <span className="block text-primary">Reliable delivery.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            I build backend applications and the delivery workflows that move
            them from development to production. My work spans integrations,
            deployment automation, cloud infrastructure, and connected systems.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                const prefersReducedMotion = window.matchMedia?.(
                  "(prefers-reduced-motion: reduce)",
                )?.matches;
                document.getElementById("projects")?.scrollIntoView({
                  behavior: prefersReducedMotion ? "auto" : "smooth",
                  block: "start",
                });
              }}
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 px-6 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary-hover",
              )}
            >
              View projects
            </a>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="min-h-11 px-6 text-sm font-semibold"
              onClick={(event) => onOpenResume(event.currentTarget)}
            >
              View resume
            </Button>
          </div>

          <ul
            aria-label="Core technology stack"
            className="mt-8 flex flex-wrap gap-2"
          >
            {heroStack.map((technology) => (
              <li key={technology}>
                <Badge
                  variant="outline"
                  className="h-auto rounded-none bg-background/90 px-2.5 py-1 font-mono text-xs uppercase tracking-wider text-foreground"
                >
                  {technology}
                </Badge>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          variants={fadeInUp}
          className="relative mx-auto w-full max-w-xl lg:col-span-5"
        >
          <div className="relative ml-auto aspect-[4/5] w-[88%] overflow-hidden rounded-none border border-border bg-card">
            <AnimatePresence>
              <motion.div
                key={theme}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: easings.materialStandard }}
                className="absolute inset-0"
              >
                <Image
                  src={
                    theme === "light"
                      ? "/assets/image-light.jpg"
                      : "/assets/image.jpg"
                  }
                  style={{
                    filter:
                      theme === "light"
                        ? "saturate(0.8) brightness(1.05)"
                        : "none",
                  }}
                  alt="Portrait of Juvan Emanuel Paulo"
                  fill
                  priority
                  sizes="(min-width: 1024px) 34vw, 88vw"
                  className="object-cover object-top"
                />
              </motion.div>
            </AnimatePresence>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/75 via-transparent to-transparent transition-colors duration-[600ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            />
          </div>
          <div className="relative -mt-20 mr-auto w-[92%] sm:-mt-24 sm:w-[78%]">
            <TerminalPreview />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
