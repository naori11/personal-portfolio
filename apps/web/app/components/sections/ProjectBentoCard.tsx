"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import {
  ArrowSquareOutIcon,
  ArrowUpRightIcon,
  BookOpenTextIcon,
  GithubLogoIcon,
  ImagesIcon,
  LockIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TechBadge } from "../../../components/TechBadge";
import { RevealOnScroll } from "../../../components/motion/RevealOnScroll";
import { easings } from "../../../lib/motion";
import { featuredProject } from "../home/home-content";
import {
  STATUS_BADGE_CLASSES,
  type Project,
  type ProjectStatusBadgeData,
} from "./projects-data";

export const HOVER_SLIDE_INTERVAL_MS = 2500;

const PEEK_BUTTON_CLASS =
  "flex h-full min-h-11 w-full cursor-pointer flex-col gap-3 bg-popover p-(--card-spacing) text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

/**
 * Renders the project lifecycle status pill with WCAG AA tone styling.
 */
export function ProjectStatusBadge({
  badge,
}: {
  badge: ProjectStatusBadgeData;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-auto rounded-sm px-2 py-0.5 font-mono text-xs uppercase tracking-wider",
        STATUS_BADGE_CLASSES[badge.tone],
      )}
    >
      {badge.text}
    </Badge>
  );
}

/**
 * Renders the wrapped list of brand-icon TechBadge pills for a project stack.
 */
export function ProjectTechBadges({
  tech,
  className,
}: {
  tech: string[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {tech.map((item) => (
        <TechBadge key={item} tech={item} variant="secondary" />
      ))}
    </div>
  );
}

/**
 * Renders primary Case Study trigger alongside repository, demo, and screenshot actions.
 */
export function ProjectActions({
  project,
  onOpenCaseStudy,
  onOpenGallery,
}: {
  project: Project;
  onOpenCaseStudy: (projectId: string) => void;
  onOpenGallery: (projectId: string, initialIndex?: number) => void;
}) {
  return (
    <>
      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={() => onOpenCaseStudy(project.id)}
        className="min-h-11 px-3 font-mono text-xs uppercase tracking-wider"
      >
        <BookOpenTextIcon className="size-4" aria-hidden="true" />
        Case Study
      </Button>

      {project.github ? (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-11 px-3 font-mono text-xs uppercase tracking-wider text-tertiary hover:text-tertiary",
          )}
        >
          <GithubLogoIcon className="size-4" aria-hidden="true" />
          GitHub
        </a>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled
          className="min-h-11 px-3 font-mono text-xs uppercase tracking-wider disabled:opacity-75"
        >
          <LockIcon className="size-4" aria-hidden="true" />
          Private sandbox
        </Button>
      )}

      {project.demo && (
        <a
          href={project.demo}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-11 px-3 font-mono text-xs uppercase tracking-wider text-primary hover:text-primary",
          )}
        >
          <ArrowSquareOutIcon className="size-4" aria-hidden="true" />
          Live Demo
        </a>
      )}

      {project.screenshots.length > 0 && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onOpenGallery(project.id)}
          className="min-h-11 px-3 font-mono text-xs uppercase tracking-wider"
        >
          <ImagesIcon className="size-4" aria-hidden="true" />
          Screenshots
        </Button>
      )}
    </>
  );
}

function ProjectScreenshotPeek({
  project,
  isActive,
  activeIndex,
  onAdvanceSlide,
  onOpenGallery,
  onOpenCaseStudy,
}: {
  project: Project;
  isActive: boolean;
  activeIndex: number;
  onAdvanceSlide: () => void;
  onOpenGallery: (projectId: string, initialIndex?: number) => void;
  onOpenCaseStudy: (projectId: string) => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const screenshotCount = project.screenshots.length;

  useEffect(() => {
    const prefersReducedMotion =
      shouldReduceMotion ||
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    if (!isActive || screenshotCount <= 1 || prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(
      onAdvanceSlide,
      HOVER_SLIDE_INTERVAL_MS,
    );

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isActive, screenshotCount, shouldReduceMotion, onAdvanceSlide]);

  const displayedIndex =
    isActive && screenshotCount > 0 ? activeIndex % screenshotCount : 0;
  const activeShot = project.screenshots[displayedIndex];

  if (!activeShot) {
    return (
      <div className="bento-peek">
        <button
          type="button"
          onClick={() => onOpenCaseStudy(project.id)}
          aria-label={`Open 5-part case study for ${project.title}`}
          className={PEEK_BUTTON_CLASS}
        >
          <div
            aria-hidden="true"
            className="flex h-full w-full flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-tertiary">
                  Screenshots pending
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium uppercase tracking-wider text-primary">
                  Open 5-part case study
                  <ArrowUpRightIcon
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </span>
              </div>
              <p className="font-heading text-lg font-bold text-foreground">
                {project.title}
              </p>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Preview screenshots are pending. Open the case study for
              architecture and build details.
            </p>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="bento-peek">
      <button
        type="button"
        onClick={() => onOpenGallery(project.id, displayedIndex)}
        aria-label={`Open screenshot gallery for ${project.title}`}
        className={PEEK_BUTTON_CLASS}
      >
        <div
          aria-hidden="true"
          className="flex h-full min-h-0 w-full flex-col gap-3"
        >
          <div className="shrink-0 space-y-1">
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-tertiary">
                Screenshot preview
              </span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {displayedIndex + 1} / {screenshotCount}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium uppercase tracking-wider text-primary">
                  Open gallery
                  <ArrowUpRightIcon
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
            <p className="truncate font-heading text-base font-bold text-foreground">
              {project.title}
            </p>
          </div>

          <div className="relative min-h-0 w-full flex-1 overflow-hidden rounded-md border border-border bg-background">
            {isActive && (
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={activeShot.src}
                  initial={
                    shouldReduceMotion ? false : { x: "100%", opacity: 0.4 }
                  }
                  animate={{ x: 0, opacity: 1 }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { x: "-100%", opacity: 0.4 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.35,
                    ease: easings.easeOutExpo,
                  }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeShot.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 520px, 90vw"
                    className="object-contain"
                  />
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          <p className="shrink-0 truncate font-mono text-xs text-muted-foreground">
            {activeShot.description}
          </p>
        </div>
      </button>
    </div>
  );
}

function FlagshipTileContent({ project }: { project: Project }) {
  return (
    <div className="grid flex-1 grid-cols-1 xl:grid-cols-[minmax(0,1.25fr)_auto_minmax(0,1fr)]">
      <div className="flex flex-col gap-5 p-(--card-spacing)">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="block font-mono text-xs uppercase tracking-widest text-tertiary">
              {project.category}
            </span>
            <h3 className="mt-2 font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
              {project.title}
            </h3>
          </div>
          {project.statusBadge && (
            <ProjectStatusBadge badge={project.statusBadge} />
          )}
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <ProjectTechBadges tech={project.tech} className="mt-auto" />
      </div>

      <Separator className="xl:hidden" />
      <Separator orientation="vertical" className="hidden xl:block" />

      <div className="flex flex-col justify-center p-(--card-spacing)">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Delivery path
        </p>
        <ol
          aria-label="Cloud Portfolio deployment flow"
          className="mt-4 space-y-4"
        >
          {featuredProject.pipeline.map((step, index) => (
            <li key={step.label} className="border-l-2 border-border pl-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs tabular-nums text-tertiary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-heading text-sm font-semibold text-foreground">
                  {step.label}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

interface ProjectBentoCardProps {
  project: Project;
  delay?: number;
  onOpenCaseStudy: (projectId: string) => void;
  onOpenGallery: (projectId: string, initialIndex?: number) => void;
}

/**
 * Stationary bento grid project card with hover/focus-revealed screenshot slideshow peek.
 */
export function ProjectBentoCard({
  project,
  delay = 0,
  onOpenCaseStudy,
  onOpenGallery,
}: ProjectBentoCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const isPeekActive = isHovered || isFocused;

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") {
      setIsHovered(true);
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    if (!isFocused) {
      setSlideIndex(0);
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false);
      if (!isHovered) {
        setSlideIndex(0);
      }
    }
  };

  const handleAdvanceSlide = useCallback(() => {
    setSlideIndex((prev) =>
      project.screenshots.length > 0
        ? (prev + 1) % project.screenshots.length
        : 0,
    );
  }, [project.screenshots.length]);

  return (
    <RevealOnScroll
      delay={delay}
      className={cn("h-full", project.bentoSpanClass)}
    >
      <div
        className="bento-tile h-full"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        <Card className="flex h-full flex-col gap-0 rounded-lg border border-border bg-card py-0 ring-0 shadow-none transition-colors hover:border-primary/45 focus-within:border-primary/45 [--card-spacing:--spacing(6)]">
          <div className="relative flex flex-1 flex-col overflow-hidden">
            {project.isFlagship ? (
              <FlagshipTileContent project={project} />
            ) : (
              <>
                <CardHeader className="pt-(--card-spacing) pb-4">
                  <div className="space-y-2">
                    <span className="block font-mono text-xs uppercase tracking-widest text-tertiary">
                      {project.category}
                    </span>
                    <CardTitle>
                      <h3 className="font-heading text-2xl font-bold text-foreground">
                        {project.title}
                      </h3>
                    </CardTitle>
                  </div>
                  {project.statusBadge && (
                    <CardAction>
                      <ProjectStatusBadge badge={project.statusBadge} />
                    </CardAction>
                  )}
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-5 pb-(--card-spacing)">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                  <ProjectTechBadges tech={project.tech} className="mt-auto" />
                </CardContent>
              </>
            )}

            <ProjectScreenshotPeek
              project={project}
              isActive={isPeekActive}
              activeIndex={slideIndex}
              onAdvanceSlide={handleAdvanceSlide}
              onOpenGallery={onOpenGallery}
              onOpenCaseStudy={onOpenCaseStudy}
            />
          </div>

          <CardFooter className="mt-auto flex flex-wrap items-center gap-2 border-border">
            <ProjectActions
              project={project}
              onOpenCaseStudy={onOpenCaseStudy}
              onOpenGallery={onOpenGallery}
            />
          </CardFooter>
        </Card>
      </div>
    </RevealOnScroll>
  );
}
