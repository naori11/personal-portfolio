"use client";

import { useState } from "react";
import { RevealOnScroll } from "../../../components/motion/RevealOnScroll";
import { ProjectBentoCard } from "./ProjectBentoCard";
import {
  ProjectCaseStudyDialog,
  type ProjectDialogTab,
} from "./ProjectCaseStudyDialog";
import { allProjects } from "./projects-data";

/**
 * Portfolio projects section presenting all 5 projects in a 12-column bento grid
 * with hover-revealed screenshot slideshow peeks and a unified Case Study / Screenshots modal.
 */
export function ProjectsSection() {
  const [dialogState, setDialogState] = useState<{
    projectId: string;
    tab: ProjectDialogTab;
    screenshotIndex: number;
  } | null>(null);

  const selectedProject =
    dialogState !== null
      ? (allProjects.find((project) => project.id === dialogState.projectId) ??
        null)
      : null;

  const openCaseStudy = (projectId: string) => {
    setDialogState({ projectId, tab: "case-study", screenshotIndex: 0 });
  };

  const openGallery = (projectId: string, initialIndex = 0) => {
    setDialogState({
      projectId,
      tab: "screenshots",
      screenshotIndex: initialIndex,
    });
  };

  const closeDialog = () => {
    setDialogState(null);
  };

  return (
    <section
      id="projects"
      className="scroll-mt-20 mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-8 sm:pt-20 sm:pb-24"
    >
      <RevealOnScroll>
        <header className="mb-12 max-w-3xl">
          <div className="mb-4 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-tertiary"
            />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-tertiary">
              Project Portfolio
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-5xl md:text-7xl font-bold tracking-tighter text-foreground text-balance">
            Things I&apos;ve <span className="text-primary italic">Built.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
            From cloud infrastructure and automated deployment pipelines to
            backend and IoT systems. Real projects solving real problems.
          </p>
        </header>
      </RevealOnScroll>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12 lg:items-stretch">
        {allProjects.map((project, index) => (
          <ProjectBentoCard
            key={project.id}
            project={project}
            delay={index * 0.06}
            onOpenCaseStudy={openCaseStudy}
            onOpenGallery={openGallery}
          />
        ))}
      </div>

      <ProjectCaseStudyDialog
        project={selectedProject}
        activeTab={dialogState?.tab ?? "case-study"}
        initialScreenshotIndex={dialogState?.screenshotIndex ?? 0}
        onTabChange={(tab) =>
          setDialogState((prev) => (prev ? { ...prev, tab } : null))
        }
        onClose={closeDialog}
      />
    </section>
  );
}
