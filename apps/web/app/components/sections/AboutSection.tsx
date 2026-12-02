"use client";

import {
  ArrowUpRightIcon,
  CertificateIcon,
  GraduationCapIcon,
  MedalIcon,
  TrophyIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TechBadge } from "../../../components/TechBadge";
import { HoverLiftCard } from "../../../components/motion/HoverLiftCard";
import { RevealOnScroll } from "../../../components/motion/RevealOnScroll";
import { skillCategories } from "../../../lib/tech-badges";
import { IpodPlayer } from "../about/IpodPlayer";

interface ExperienceEntry {
  id: string;
  role: string;
  period: string;
  organization: string;
  description: string;
  isUpcoming?: boolean;
  isPrimaryMilestone?: boolean;
}

interface CertificationItem {
  title: string;
  issuer: string;
  provider: "microsoft" | "oracle";
  href: string;
}

function CertificationProviderLogo({
  provider,
}: {
  provider: CertificationItem["provider"];
}) {
  if (provider === "microsoft") {
    return (
      <svg
        viewBox="0 0 23 23"
        aria-hidden="true"
        className="size-5 shrink-0"
        data-provider="microsoft"
      >
        <rect x="1" y="1" width="10" height="10" fill="#F25022" />
        <rect x="12" y="1" width="10" height="10" fill="#7FBA00" />
        <rect x="1" y="12" width="10" height="10" fill="#00A4EF" />
        <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-5 shrink-0 text-[#C74634] dark:text-[#FF5B45]"
      data-provider="oracle"
    >
      <rect
        x="2.25"
        y="6.75"
        width="19.5"
        height="10.5"
        rx="5.25"
        stroke="currentColor"
        strokeWidth="3.2"
      />
    </svg>
  );
}

const experienceEntries: readonly ExperienceEntry[] = [
  {
    id: "upcoming-2027",
    role: "Upcoming Role",
    period: "STARTING 2027",
    organization: "I AM EMPLOYED NEXT YEAR",
    description: "Details soon!",
    isUpcoming: true,
    isPrimaryMilestone: true,
  },
  {
    id: "genwatt-apprenticeship",
    role: "Backend Developer (Apprenticeship)",
    period: "JUN 2026 - AUG 2026",
    organization: "GENWATT ENERGY SOLUTIONS",
    description:
      "Led the cloud migration of OCPP API services and compute instances from Azure to GCP. Hardened GCP Compute instances with strict firewall rules and reverse proxies, while automating staging and production deployments via GitHub Actions CI/CD pipelines.",
    isPrimaryMilestone: true,
  },
  {
    id: "genwatt-intern",
    role: "Backend Developer Intern",
    period: "JAN 2026 - MAY 2026",
    organization: "GENWATT ENERGY SOLUTIONS",
    description:
      "Developed backend architecture for the EV charger booking application. Integrated PayMongo payment gateway APIs for secure transaction processing and configured physical chargers using SteVe OCPP server endpoints.",
  },
  {
    id: "nu-pbl2",
    role: "Lead Student Developer - Capstone (PBL2)",
    period: "2024 - 2025",
    organization: "NU-FAIRVIEW",
    description:
      "Led system architecture, database schema design, and API integration across mobile, backend, and microcontroller components for the senior capstone team.",
  },
  {
    id: "nu-pbl1",
    role: "Student Web Developer - Client Systems (PBL1)",
    period: "2023 - 2024",
    organization: "NU-FAIRVIEW",
    description:
      "Owned full-stack delivery and relational data modeling for an academic client business system, coordinating requirements, reporting workflows, and local server deployment.",
  },
];

const certifications: readonly CertificationItem[] = [
  {
    title: "Microsoft Certified: Azure Fundamentals (AZ-900)",
    issuer: "Microsoft Azure",
    provider: "microsoft",
    href: "https://learn.microsoft.com/en-us/users/juvanpaulo-8654/credentials/a501b56f522784f7?ref=https%3A%2F%2Fwww.linkedin.com%2F",
  },
  {
    title:
      "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate",
    issuer: "Oracle",
    provider: "oracle",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=4EC61C0CD479544341A52D2EAFEA145AB0BC97260EBF72AA88AFA338B9B6A049",
  },
  {
    title: "Oracle Cloud Infrastructure 2025 Certified Foundations Associate",
    issuer: "Oracle",
    provider: "oracle",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=5CF17CD1239DE27ED3CBAB5F9ADF69EAFB4E9882570647A746A9CBFECA5A05AC",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20"
    >
      {/* Narrative Bio & Favorite Tracks Player */}
      <div className="mb-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <RevealOnScroll className="min-w-0 lg:col-span-7">
          <header className="max-w-3xl">
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-tertiary">
              About Me // Biography
            </p>
            <h2
              id="about-heading"
              className="font-heading text-3xl sm:text-5xl md:text-7xl lg:text-[3.25rem] xl:text-[4.25rem] font-black uppercase tracking-tighter leading-none text-foreground"
            >
              BUILDING INFRASTRUCTURE <br />
              <span className="text-primary">THAT WORKS.</span>
            </h2>
            <div className="mt-6 max-w-2xl space-y-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
              <p>
                I recently graduated Magna Cum Laude from National University -
                Fairview with a degree in BSIT-MI, based in Caloocan City,
                Philippines. As a kid, I had a habit of taking apart household
                electronics to see how they work, though I didn&apos;t exactly
                repair any of it. Luckily, taking apart cloud infrastructure and
                software systems is way easier to repair, which led me to focus
                on cloud engineering, supported by DevOps and backend
                development.
              </p>
              <p>
                My main focus is building cloud environments that are fast,
                reliable, and secure. Alongside my upcoming 2027 role, I&apos;m
                always glad to connect with teams and engineers building
                scalable infrastructure—or anyone who enjoys figuring out how
                complex systems fit together!
              </p>
            </div>
          </header>
        </RevealOnScroll>

        <RevealOnScroll delay={0.08} className="lg:col-span-5">
          <IpodPlayer />
        </RevealOnScroll>
      </div>

      {/* Experience, Skills, Certifications & Philosophy Bento Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Experience & Background Card */}
        <RevealOnScroll className="lg:col-span-7">
          <HoverLiftCard className="h-full">
            <Card className="h-full min-w-0 rounded-lg border border-border/70 bg-card shadow-sm shadow-black/5 dark:border-border/30 dark:shadow-lg dark:shadow-black/20 ring-0 [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
              <CardHeader>
                <CardTitle>
                  <h3 className="font-heading text-xl font-bold tracking-tight text-foreground">
                    Experience &amp; Background
                  </h3>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-[6px] w-px bg-border"
                  />
                  <ol className="space-y-10">
                    {experienceEntries.map((entry) => (
                      <li key={entry.id} className="relative pl-8">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute top-1.5 left-0 size-3.5 rounded-full border-2 border-card",
                            entry.isUpcoming
                              ? "bg-tertiary"
                              : entry.isPrimaryMilestone
                                ? "bg-primary"
                                : "bg-muted-foreground/50",
                          )}
                        />
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <h4 className="font-heading text-xl font-bold text-foreground">
                            {entry.role}
                          </h4>
                          <span className="shrink-0 font-mono text-xs sm:text-sm tabular-nums text-tertiary">
                            {entry.period}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-xs tracking-wider text-muted-foreground">
                          {entry.organization}
                        </div>
                        <p
                          className={cn(
                            "mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground",
                            entry.isUpcoming && "italic",
                          )}
                        >
                          {entry.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </CardContent>
            </Card>
          </HoverLiftCard>
        </RevealOnScroll>

        {/* Right Column: Technical Skills, Certifications & Philosophy */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
          {/* Technical Skills Card */}
          <RevealOnScroll delay={0.06}>
            <HoverLiftCard>
              <Card className="rounded-lg border border-border/70 bg-card shadow-sm shadow-black/5 dark:border-border/30 dark:shadow-lg dark:shadow-black/20 ring-0 [--card-spacing:--spacing(6)]">
                <CardHeader>
                  <CardTitle>
                    <h3 className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-foreground">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-tertiary"
                      />
                      Technical Skills
                    </h3>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue={skillCategories[0]?.id ?? "cloud-devops"}>
                    <TabsList className="grid h-auto w-full grid-cols-1 gap-1 rounded-md bg-muted p-1 sm:grid-cols-2 group-data-horizontal/tabs:h-auto">
                      {skillCategories.map((category) => (
                        <TabsTrigger
                          key={category.id}
                          value={category.id}
                          className="h-auto min-h-11 w-full rounded-sm px-2.5 py-2 text-center font-mono text-xs leading-snug whitespace-normal text-muted-foreground data-active:text-foreground"
                        >
                          {category.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>

                    {skillCategories.map((category) => (
                      <TabsContent
                        key={category.id}
                        value={category.id}
                        className="pt-4 lg:min-h-[120px]"
                      >
                        <div className="flex flex-wrap gap-2">
                          {category.skills.map((skill) => (
                            <TechBadge
                              key={skill}
                              tech={skill}
                              variant="secondary"
                            />
                          ))}
                        </div>
                      </TabsContent>
                    ))}
                  </Tabs>
                </CardContent>
              </Card>
            </HoverLiftCard>
          </RevealOnScroll>

          {/* Certifications Card */}
          <RevealOnScroll delay={0.12}>
            <HoverLiftCard>
              <Card className="rounded-lg border border-border/70 bg-card shadow-sm shadow-black/5 dark:border-border/30 dark:shadow-lg dark:shadow-black/20 ring-0 [--card-spacing:--spacing(6)]">
                <CardHeader>
                  <CardTitle>
                    <h3 className="font-heading text-xl font-bold tracking-tight text-foreground">
                      Certifications
                    </h3>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {certifications.map((cert) => (
                      <li key={cert.href}>
                        <a
                          href={cert.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex min-h-11 items-start gap-3 rounded-md py-1.5 text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary/70 transition-colors group-hover:bg-secondary">
                            <CertificationProviderLogo
                              provider={cert.provider}
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                              {cert.title}
                            </span>
                            <span className="mt-1 block font-mono text-xs text-tertiary">
                              {cert.issuer}
                            </span>
                          </span>
                          <ArrowUpRightIcon
                            className="mt-1 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </HoverLiftCard>
          </RevealOnScroll>

          {/* Closing Quote Card */}
          <RevealOnScroll delay={0.18} className="flex-1">
            <HoverLiftCard className="h-full">
              <Card className="relative flex h-full min-h-[180px] min-w-0 flex-col justify-center overflow-hidden rounded-lg border border-border/70 bg-card shadow-sm shadow-black/5 dark:border-border/30 dark:shadow-lg dark:shadow-black/20 ring-0 [--card-spacing:--spacing(6)]">
                <CardContent className="relative z-10">
                  <div className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-tertiary">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-tertiary"
                    />
                    Philosophy
                  </div>
                  <h3 className="mt-3 font-heading text-2xl sm:text-3xl font-black italic tracking-tight text-foreground">
                    &ldquo;Que sera, sera.&rdquo;
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                    Whatever will be, will be. Embrace adaptability, focus on
                    what you can control, and leave the rest to unfold.
                  </p>
                </CardContent>
              </Card>
            </HoverLiftCard>
          </RevealOnScroll>
        </div>
      </div>

      {/* Full-Width Education & Honors Anchor */}
      <RevealOnScroll delay={0.08} className="mt-6">
        <HoverLiftCard>
          <Card className="min-w-0 rounded-lg border border-border/60 bg-secondary/80 py-0 shadow-inner ring-0 dark:border-border/25 dark:bg-[#080e1d]">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_auto_minmax(0,1.5fr)]">
              {/* Degree & University */}
              <div className="flex items-start gap-4 p-6 sm:p-8">
                <GraduationCapIcon
                  className="mt-0.5 size-8 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Education
                  </div>
                  <h3 className="mt-2 font-heading text-xl sm:text-2xl font-bold leading-tight text-foreground">
                    B.S. in Information Technology
                  </h3>
                  <p className="mt-1.5 font-mono text-xs text-tertiary">
                    Mobile &amp; Internet Technologies
                  </p>
                  <p className="mt-2 text-sm text-foreground">
                    National University - Fairview
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                    GRADUATED: AUG 2026
                  </p>
                </div>
              </div>

              <Separator className="bg-border/30 lg:hidden" />
              <Separator
                orientation="vertical"
                className="hidden bg-border/30 lg:block"
              />

              {/* Honors & Scholar */}
              <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
                <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Honors &amp; Scholar
                </div>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
                  <li className="flex items-start gap-3">
                    <TrophyIcon
                      weight="fill"
                      className="mt-0.5 size-5 shrink-0 text-[var(--accent-gold)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-foreground">
                        Magna Cum Laude
                      </div>
                      <div className="mt-0.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                        Academic Distinction
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <CertificateIcon
                      weight="fill"
                      className="mt-0.5 size-5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-foreground">
                        SM Foundation Scholar
                      </div>
                      <div className="mt-0.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                        Full Academic Scholarship
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <MedalIcon
                      weight="fill"
                      className="mt-0.5 size-5 shrink-0 text-tertiary"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-foreground">
                        Consistent Dean&apos;s Lister
                      </div>
                      <div className="mt-0.5 font-mono text-xs uppercase tracking-wider tabular-nums text-muted-foreground">
                        2022 - 2026 Honor Roll
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </HoverLiftCard>
      </RevealOnScroll>
    </section>
  );
}
