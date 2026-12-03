"use client";

import Image from "next/image";
import { useEffect, useState, type KeyboardEvent } from "react";
import {
  ArrowSquareOutIcon,
  BookOpenTextIcon,
  CheckCircleIcon,
  GithubLogoIcon,
  GraphIcon,
  ImagesIcon,
  LightbulbIcon,
  LockIcon,
  ShieldWarningIcon,
  WarningCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TechBadge } from "../../../components/TechBadge";
import { ProjectStatusBadge } from "./ProjectBentoCard";
import type { Project, ProjectCaseStudy } from "./projects-data";

export type ProjectDialogTab = "case-study" | "screenshots";

interface ProjectCaseStudyDialogProps {
  project: Project | null;
  activeTab: ProjectDialogTab;
  initialScreenshotIndex?: number;
  onTabChange: (tab: ProjectDialogTab) => void;
  onClose: () => void;
}

const CASE_STUDY_SECTIONS = [
  { key: "problem", title: "Problem", Icon: WarningCircleIcon },
  { key: "solution", title: "Solution", Icon: LightbulbIcon },
  { key: "architecture", title: "Architecture", Icon: GraphIcon },
  {
    key: "challenges",
    title: "Challenges encountered",
    Icon: ShieldWarningIcon,
  },
  { key: "results", title: "Results", Icon: CheckCircleIcon },
] as const satisfies ReadonlyArray<{
  key: keyof ProjectCaseStudy;
  title: string;
  Icon: typeof WarningCircleIcon;
}>;

function ProjectCaseStudyDialogBody({
  project,
  activeTab,
  initialScreenshotIndex = 0,
  onTabChange,
}: {
  project: Project;
  activeTab: ProjectDialogTab;
  initialScreenshotIndex?: number;
  onTabChange: (tab: ProjectDialogTab) => void;
}) {
  const safeInitialIndex =
    project.screenshots.length > 0
      ? Math.min(
          Math.max(initialScreenshotIndex, 0),
          project.screenshots.length - 1,
        )
      : 0;
  const [selectedImage, setSelectedImage] = useState(safeInitialIndex);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();

  const hasScreenshots = project.screenshots.length > 0;
  const effectiveTab: ProjectDialogTab = hasScreenshots
    ? activeTab
    : "case-study";
  const activeScreenshot = project.screenshots[selectedImage];

  useEffect(() => {
    if (!carouselApi) return;

    const syncSelected = () => {
      setSelectedImage(carouselApi.selectedScrollSnap());
    };

    syncSelected();
    carouselApi.on("select", syncSelected);
    carouselApi.on("reInit", syncSelected);

    return () => {
      carouselApi.off("select", syncSelected);
      carouselApi.off("reInit", syncSelected);
    };
  }, [carouselApi]);

  const handleThumbnailClick = (index: number) => {
    setSelectedImage(index);
    carouselApi?.scrollTo(index);
  };

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      effectiveTab !== "screenshots" ||
      event.defaultPrevented ||
      (event.target instanceof Element &&
        (event.target.closest('[data-slot="carousel"]') ||
          event.target.closest('[role="tablist"]')))
    ) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      carouselApi?.scrollPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      carouselApi?.scrollNext();
    }
  };

  return (
    <DialogContent
      showCloseButton={false}
      onKeyDown={handleDialogKeyDown}
      className="max-h-[92vh] grid-cols-[minmax(0,1fr)] overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-4 ring-0 shadow-none sm:max-w-4xl sm:p-6"
    >
      <DialogHeader className="flex-row items-start justify-between gap-4 border-b border-border pb-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <DialogTitle className="font-heading text-lg font-bold text-foreground sm:text-xl">
              {project.title}
            </DialogTitle>
            {project.statusBadge && (
              <ProjectStatusBadge badge={project.statusBadge} />
            )}
          </div>
          <DialogDescription className="font-mono text-xs text-muted-foreground">
            {effectiveTab === "screenshots"
              ? "Project screenshot gallery"
              : `Engineering case study · ${project.category}`}
          </DialogDescription>
        </div>

        <DialogClose
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11 shrink-0 text-muted-foreground hover:text-foreground"
              aria-label={
                effectiveTab === "screenshots"
                  ? "Close gallery"
                  : "Close case study"
              }
            />
          }
        >
          <XIcon className="size-5" aria-hidden="true" />
        </DialogClose>
      </DialogHeader>

      <Tabs
        value={effectiveTab}
        onValueChange={(value) => {
          if (value === "case-study" || value === "screenshots") {
            onTabChange(value);
          }
        }}
        className="min-w-0 w-full gap-4"
      >
        <TabsList className="w-fit p-1 group-data-horizontal/tabs:h-auto">
          <TabsTrigger
            value="case-study"
            className="min-h-11 gap-2 px-3.5 py-2 font-mono text-xs uppercase tracking-wider"
          >
            <BookOpenTextIcon className="size-4" aria-hidden="true" />
            Case Study
          </TabsTrigger>
          {hasScreenshots && (
            <TabsTrigger
              value="screenshots"
              className="min-h-11 gap-2 px-3.5 py-2 font-mono text-xs uppercase tracking-wider"
            >
              <ImagesIcon className="size-4" aria-hidden="true" />
              Screenshots
              <span className="tabular-nums text-muted-foreground">
                ({project.screenshots.length})
              </span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="case-study" className="min-w-0 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {project.tech.map((item) => (
                <TechBadge key={item} tech={item} variant="secondary" />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                <span className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border px-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  <LockIcon className="size-4" aria-hidden="true" />
                  Private sandbox
                </span>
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
            </div>
          </div>

          <Separator />

          <ScrollArea className="pr-3 [&_[data-slot=scroll-area-viewport]]:max-h-[54vh] [&_[data-slot=scroll-area-viewport]]:overscroll-contain">
            <div className="space-y-5 pb-1">
              {CASE_STUDY_SECTIONS.map(({ key, title, Icon }) => (
                <section
                  key={key}
                  className="border-l-2 border-primary/40 py-1 pl-4"
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className="size-4 shrink-0 text-tertiary"
                      aria-hidden="true"
                    />
                    <h4 className="font-heading text-sm font-semibold text-foreground">
                      {title}
                    </h4>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {project.caseStudy[key]}
                  </p>
                </section>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        {hasScreenshots && (
          <TabsContent value="screenshots" className="min-w-0 space-y-4">
            <Carousel
              key={project.id}
              setApi={setCarouselApi}
              opts={{
                startIndex: selectedImage,
                loop: project.screenshots.length > 1,
              }}
              className="w-full"
            >
              <div className="relative border border-border bg-background">
                <CarouselContent className="ml-0">
                  {project.screenshots.map((screenshot, idx) => (
                    <CarouselItem key={screenshot.src} className="pl-0">
                      <div className="relative h-[44vh] max-h-[440px] min-h-[220px] w-full bg-background">
                        <Image
                          src={screenshot.src}
                          alt={`${project.title} screenshot ${idx + 1}${screenshot.description ? `: ${screenshot.description}` : ""}`}
                          fill
                          sizes="(min-width: 1024px) 840px, 92vw"
                          className="object-contain"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>

                {project.screenshots.length > 1 && (
                  <>
                    <CarouselPrevious
                      variant="outline"
                      size="icon"
                      className="left-2 min-h-11 min-w-11 border-border bg-background/90 text-foreground hover:bg-muted"
                    />
                    <CarouselNext
                      variant="outline"
                      size="icon"
                      className="right-2 min-h-11 min-w-11 border-border bg-background/90 text-foreground hover:bg-muted"
                    />
                  </>
                )}
              </div>
            </Carousel>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 font-mono text-xs">
              <p className="text-foreground">
                {activeScreenshot?.description ?? `${project.title} screenshot`}
              </p>
              <p className="tabular-nums text-muted-foreground">
                {selectedImage + 1} / {project.screenshots.length}
              </p>
            </div>

            {project.screenshots.length > 1 && (
              <div
                className="flex w-full max-w-full gap-2 overflow-x-auto pb-2"
                role="group"
                aria-label="Screenshot thumbnails"
              >
                {project.screenshots.map((screenshot, idx) => {
                  const isActive = idx === selectedImage;
                  return (
                    <Button
                      key={screenshot.src}
                      type="button"
                      variant="outline"
                      onClick={() => handleThumbnailClick(idx)}
                      aria-label={`View screenshot ${idx + 1}`}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative h-14 w-24 min-h-11 shrink-0 overflow-hidden rounded-md p-0 sm:h-16 sm:w-28",
                        isActive
                          ? "border-primary ring-1 ring-primary"
                          : "border-border opacity-75 hover:opacity-100",
                      )}
                    >
                      <Image
                        src={screenshot.src}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                      <span className="absolute right-1 bottom-1 bg-background/90 px-1.5 py-0.5 font-mono text-xs tabular-nums text-foreground">
                        {idx + 1}
                      </span>
                    </Button>
                  );
                })}
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>
    </DialogContent>
  );
}

/**
 * Unified project modal combining the 5-part engineering case study and screenshot gallery.
 */
export function ProjectCaseStudyDialog({
  project,
  activeTab,
  initialScreenshotIndex = 0,
  onTabChange,
  onClose,
}: ProjectCaseStudyDialogProps) {
  return (
    <Dialog
      open={project !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {project && (
        <ProjectCaseStudyDialogBody
          key={project.id}
          project={project}
          activeTab={activeTab}
          initialScreenshotIndex={initialScreenshotIndex}
          onTabChange={onTabChange}
        />
      )}
    </Dialog>
  );
}
