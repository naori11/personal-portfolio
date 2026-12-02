"use client";

import Image from "next/image";
import { useEffect, useState, type KeyboardEvent } from "react";
import {
  ArrowSquareOutIcon,
  GithubLogoIcon,
  ImagesIcon,
  LockIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { AspectRatio } from "@/components/ui/aspect-ratio";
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
import { Separator } from "@/components/ui/separator";
import { TechBadge } from "../../../components/TechBadge";
import { HoverLiftCard } from "../../../components/motion/HoverLiftCard";
import { RevealOnScroll } from "../../../components/motion/RevealOnScroll";
import { featuredProject } from "../home/home-content";

interface ProjectScreenshot {
  src: string;
  description: string;
}

type StatusTone = "emerald" | "cyan" | "amber";

interface ProjectStatusBadgeData {
  text: string;
  tone: StatusTone;
}

interface Project {
  id: string;
  title: string;
  description: string;
  tech: string[];
  github: string | null;
  demo: string | null;
  screenshots: ProjectScreenshot[];
  statusBadge?: ProjectStatusBadgeData;
}

const STATUS_BADGE_CLASSES: Record<StatusTone, string> = {
  emerald:
    "border-emerald-700/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  cyan: "border-cyan-700/30 bg-cyan-500/10 text-cyan-800 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-300",
  amber:
    "border-amber-700/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
};

const flagshipProject: Project = {
  id: "juvan-tech",
  title: "Cloud Portfolio IaC - JUVAN.TECH",
  statusBadge: {
    text: "LIVE // ACTIVE DEV",
    tone: "emerald",
  },
  description:
    "My personal portfolio website (this website literally), hosted on Azure with Bicep Infrastructure as Code and automated CI/CD on a Next.js monorepo. It serves as a live demo of cloud provisioning and continuous delivery workflows.",
  tech: ["AZURE", "GITHUB ACTIONS", "TURBOREPO", "NEXT.JS", "TAILWIND CSS"],
  github: "https://github.com/naori11/personal-portfolio",
  demo: "https://www.juvan.tech",
  screenshots: [
    {
      src: "/assets/projects/juvan.tech/homepage.png",
      description: "Homepage - Terminal-inspired UI",
    },
    {
      src: "/assets/projects/juvan.tech/projects.png",
      description: "Projects Page - Portfolio Overview",
    },
    {
      src: "/assets/projects/juvan.tech/about.png",
      description: "About Section - Professional Experience & Skills",
    },
    {
      src: "/assets/projects/juvan.tech/contact.png",
      description: "Contact Form - Interactive Inquiry System",
    },
  ],
};

const supportingGridProjects: Project[] = [
  {
    id: "maas",
    title: "MaaS (Math-as-a-Service)",
    statusBadge: {
      text: "PERSONAL SANDBOX",
      tone: "cyan",
    },
    description:
      "A personal SaaS sandbox I built to practice cloud infrastructure, container orchestration, and observability alongside backend system design. Definitely not intended for commercial use, but structured for dedicated cloud deployment with Terraform, Kubernetes, Prometheus, and Grafana.",
    tech: [
      "AZURE",
      "TERRAFORM",
      "KUBERNETES",
      "DOCKER",
      "PROMETHEUS",
      "GRAFANA",
      "FASTAPI",
      "POSTGRESQL",
      "NEXT.JS",
      "TAILWIND CSS",
    ],
    github: null,
    demo: null,
    screenshots: [
      {
        src: "/assets/projects/maas/login.png",
        description: "Initiate Session - Enterprise Authentication",
      },
      {
        src: "/assets/projects/maas/signup.png",
        description: "Provision Account - User Registration",
      },
      {
        src: "/assets/projects/maas/calculator.png",
        description: "Calculator View - High-Precision Arithmetic",
      },
      {
        src: "/assets/projects/maas/history.png",
        description: "Calculation History - Enterprise Logs",
      },
      {
        src: "/assets/projects/maas/billing.png",
        description: "Subscription Management - Tiered Billing",
      },
    ],
  },
  {
    id: "kidsync",
    title: "KidSync: Smart RFID Security",
    description:
      "A student pickup and drop-off verification system backed by Supabase cloud services, attendance monitoring, SMS notifications, and an IoT-based Physical Turnstile gate. Connects ESP32 microcontrollers and RC522 scanners to a Flutter/Supabase backend.",
    tech: ["SUPABASE", "PYTHON", "FLUTTER", "ESP32"],
    github: "https://github.com/naori11/KidSync",
    demo: "https://ksync.netlify.app/",
    screenshots: [
      {
        src: "/assets/projects/kidsync/admin-overview.png",
        description: "Admin Dashboard - System Overview",
      },
      {
        src: "/assets/projects/kidsync/admin-parents-list.png",
        description: "Admin Dashboard - Parents & Guardians Management",
      },
      {
        src: "/assets/projects/kidsync/guard-verification.png",
        description: "Guard Dashboard - Manual Override & Verification",
      },
      {
        src: "/assets/projects/kidsync/guard-recent-activity.png",
        description: "Guard Dashboard - Recent Activity Logs",
      },
      {
        src: "/assets/projects/kidsync/parent-schedule.png",
        description: "Parent App - Pick-up & Drop-off Schedule",
      },
      {
        src: "/assets/projects/kidsync/parent-home.png",
        description: "Parent App - Real-time Status",
      },
      {
        src: "/assets/projects/kidsync/driver-students.png",
        description: "Driver App - Assigned Students List",
      },
      {
        src: "/assets/projects/kidsync/driver-schedule.png",
        description: "Driver App - Daily Route Schedule",
      },
      {
        src: "/assets/projects/kidsync/teacher-attendance.png",
        description: "Teacher Dashboard - Class Attendance",
      },
      {
        src: "/assets/projects/kidsync/teacher-schedule.png",
        description: "Teacher Dashboard - Class Schedule",
      },
    ],
  },
  {
    id: "coffeetory",
    title: "Coffeetory POS",
    description:
      "A point-of-sales and inventory management system built using LAMP stack (pure vanilla PHP yes) and deployed on local server infrastructure. Also the first system that I developed for a client-based academic thesis project—will be containerized and modernized in the near future probably (???).",
    tech: ["PHP", "MYSQL", "JAVASCRIPT"],
    github: "https://github.com/naori11/Coffeetory",
    demo: null,
    screenshots: [
      {
        src: "/assets/projects/coffeetory/login.png",
        description: "Authentication - Role-Based Portal Access",
      },
      {
        src: "/assets/projects/coffeetory/cashier-pos-menu.png",
        description: "Cashier POS - Real-Time Ordering & Menu Management",
      },
      {
        src: "/assets/projects/coffeetory/cashier-online-payment-modal.png",
        description:
          "Cashier POS - E-Wallet & Digital Payment Gateway (GCash / Maya)",
      },
      {
        src: "/assets/projects/coffeetory/cashier-discount-modal.png",
        description: "Cashier POS - Senior, PWD & Custom Discount Calculator",
      },
      {
        src: "/assets/projects/coffeetory/cashier-receipt-preview.png",
        description:
          "Cashier POS - Transaction Summary & Instant Receipt Modal",
      },
      {
        src: "/assets/projects/coffeetory/cashier-printable-receipt.png",
        description:
          "Cashier POS - Auto-Generated Printable Thermal Receipt (PDF)",
      },
      {
        src: "/assets/projects/coffeetory/inventory-stock-levels.png",
        description:
          "Inventory Clerk - Real-Time Stock Levels & Reorder Thresholds",
      },
      {
        src: "/assets/projects/coffeetory/inventory-movements-tracking.png",
        description:
          "Inventory Clerk - Automated Stock Deduction & Movement History",
      },
      {
        src: "/assets/projects/coffeetory/inventory-expiration-tracking.png",
        description:
          "Inventory Clerk - Batch Expiration Alert & Monitoring Matrix",
      },
      {
        src: "/assets/projects/coffeetory/inventory-supplier-management.png",
        description: "Inventory Clerk - Supplier Directory & Contact Records",
      },
      {
        src: "/assets/projects/coffeetory/admin-dashboard-overview.png",
        description:
          "Admin Panel - Executive Sales, Alerts & Best Sellers Dashboard",
      },
      {
        src: "/assets/projects/coffeetory/admin-user-accounts.png",
        description: "Admin Panel - Role & Account Access Control Management",
      },
      {
        src: "/assets/projects/coffeetory/admin-product-management.png",
        description: "Admin Panel - Product Catalog & COGS Pricing Control",
      },
      {
        src: "/assets/projects/coffeetory/admin-transaction-history.png",
        description: "Admin Panel - Multi-Period Sales & Transaction Analytics",
      },
      {
        src: "/assets/projects/coffeetory/admin-system-audit-logs.png",
        description: "Admin Panel - User Action Security Audit & System Logs",
      },
    ],
  },
  {
    id: "ai-code-reviewer",
    title: "AI Code Reviewer",
    statusBadge: {
      text: "In Progress",
      tone: "amber",
    },
    description:
      "Dockerized CLI and FastAPI assistant utilizing Google Gemini API and GitHub Webhooks to provide real-time pull request feedback with containerized deployment.",
    tech: ["DOCKER", "GITHUB API", "FASTAPI", "GEMINI API", "PYTHON"],
    github: "https://github.com/naori11/code-reviewer",
    demo: null,
    screenshots: [],
  },
];

const allProjects: Project[] = [flagshipProject, ...supportingGridProjects];

function ProjectStatusBadge({ badge }: { badge: ProjectStatusBadgeData }) {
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

function ProjectTechBadges({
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

function ProjectActions({
  project,
  onOpenGallery,
}: {
  project: Project;
  onOpenGallery: (projectId: string) => void;
}) {
  return (
    <>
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

export function ProjectsSection() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();

  const selectedProjectData =
    selectedProjectId !== null
      ? (allProjects.find((project) => project.id === selectedProjectId) ??
        null)
      : null;

  const activeScreenshot = selectedProjectData?.screenshots[selectedImage];

  useEffect(() => {
    if (!carouselApi) return;

    const syncSelected = () => {
      setSelectedImage(carouselApi.selectedScrollSnap());
    };

    carouselApi.on("select", syncSelected);
    carouselApi.on("reInit", syncSelected);

    return () => {
      carouselApi.off("select", syncSelected);
      carouselApi.off("reInit", syncSelected);
    };
  }, [carouselApi]);

  const openGallery = (projectId: string) => {
    setSelectedProjectId(projectId);
    setSelectedImage(0);
  };

  const closeGallery = () => {
    setSelectedProjectId(null);
    setSelectedImage(0);
    setCarouselApi(undefined);
  };

  const handleThumbnailClick = (index: number) => {
    setSelectedImage(index);
    carouselApi?.scrollTo(index);
  };

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      (event.target instanceof Element &&
        event.target.closest('[data-slot="carousel"]'))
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

      {/* Flagship Project Card */}
      <RevealOnScroll>
        <HoverLiftCard>
          <Card className="rounded-lg border border-border bg-card py-0 ring-0 shadow-none transition-colors hover:border-primary/40">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_auto_minmax(0,1fr)]">
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-widest text-tertiary">
                        {featuredProject.eyebrow}
                      </p>
                      <h3 className="mt-2 font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
                        {flagshipProject.title}
                      </h3>
                    </div>
                    {flagshipProject.statusBadge && (
                      <ProjectStatusBadge badge={flagshipProject.statusBadge} />
                    )}
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                    {flagshipProject.description}
                  </p>

                  <ProjectTechBadges tech={flagshipProject.tech} />
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <ProjectActions
                    project={flagshipProject}
                    onOpenGallery={openGallery}
                  />
                </div>
              </div>

              <Separator className="lg:hidden" />
              <Separator orientation="vertical" className="hidden lg:block" />

              <div className="flex flex-col justify-center p-6 sm:p-8">
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Delivery path
                </p>
                <ol
                  aria-label="Cloud Portfolio deployment flow"
                  className="mt-5 space-y-5"
                >
                  {featuredProject.pipeline.map((step, index) => (
                    <li
                      key={step.label}
                      className="border-l-2 border-border pl-4"
                    >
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
          </Card>
        </HoverLiftCard>
      </RevealOnScroll>

      {/* Supporting 4-Project Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {supportingGridProjects.map((project, index) => (
          <RevealOnScroll
            key={project.id}
            delay={index * 0.06}
            className="h-full"
          >
            <HoverLiftCard className="h-full">
              <Card className="flex h-full flex-col rounded-lg border border-border bg-card ring-0 shadow-none transition-colors hover:border-primary/40 [--card-spacing:--spacing(6)]">
                <CardHeader>
                  <CardTitle>
                    <h3 className="font-heading text-2xl font-bold text-foreground">
                      {project.title}
                    </h3>
                  </CardTitle>
                  {project.statusBadge && (
                    <CardAction>
                      <ProjectStatusBadge badge={project.statusBadge} />
                    </CardAction>
                  )}
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-5">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                  <ProjectTechBadges tech={project.tech} className="mt-auto" />
                </CardContent>

                <CardFooter className="mt-auto flex flex-wrap items-center gap-2 border-border">
                  <ProjectActions
                    project={project}
                    onOpenGallery={openGallery}
                  />
                </CardFooter>
              </Card>
            </HoverLiftCard>
          </RevealOnScroll>
        ))}
      </div>

      {/* Screenshot Gallery Dialog */}
      <Dialog
        open={selectedProjectData !== null}
        onOpenChange={(open) => {
          if (!open) closeGallery();
        }}
      >
        {selectedProjectData && (
          <DialogContent
            showCloseButton={false}
            onKeyDown={handleDialogKeyDown}
            className="max-h-[92vh] overflow-y-auto rounded-lg border border-border bg-popover p-4 ring-0 shadow-none sm:max-w-5xl sm:p-6"
          >
            <DialogHeader className="flex-row items-start justify-between gap-4 border-b border-border pb-4">
              <div className="min-w-0 space-y-1">
                <DialogTitle className="font-heading text-lg font-bold text-foreground sm:text-xl">
                  {selectedProjectData.title}
                </DialogTitle>
                <DialogDescription className="font-mono text-xs text-muted-foreground">
                  Project screenshot gallery
                </DialogDescription>
              </div>
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="min-h-11 min-w-11 shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label="Close gallery"
                  />
                }
              >
                <XIcon className="size-5" aria-hidden="true" />
              </DialogClose>
            </DialogHeader>

            <Carousel
              key={selectedProjectData.id}
              setApi={setCarouselApi}
              opts={{
                startIndex: 0,
                loop: selectedProjectData.screenshots.length > 1,
              }}
              className="w-full"
            >
              <div className="relative border border-border bg-background">
                <CarouselContent className="ml-0">
                  {selectedProjectData.screenshots.map((screenshot, idx) => (
                    <CarouselItem key={screenshot.src} className="pl-0">
                      <AspectRatio ratio={16 / 9} className="bg-background">
                        <Image
                          src={screenshot.src}
                          alt={`${selectedProjectData.title} screenshot ${idx + 1}${screenshot.description ? `: ${screenshot.description}` : ""}`}
                          fill
                          sizes="(min-width: 1024px) 920px, 92vw"
                          className="object-contain"
                        />
                      </AspectRatio>
                    </CarouselItem>
                  ))}
                </CarouselContent>

                {selectedProjectData.screenshots.length > 1 && (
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
                {activeScreenshot?.description ??
                  `${selectedProjectData.title} screenshot`}
              </p>
              <p className="tabular-nums text-muted-foreground">
                {selectedImage + 1} / {selectedProjectData.screenshots.length}
              </p>
            </div>

            {selectedProjectData.screenshots.length > 1 && (
              <div
                className="flex gap-2 overflow-x-auto pb-1"
                role="group"
                aria-label="Screenshot thumbnails"
              >
                {selectedProjectData.screenshots.map((screenshot, idx) => {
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
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
