"use client";

import { useRef, useState } from "react";
import { Capabilities } from "./components/home/Capabilities";
import { HeroIntro } from "./components/home/HeroIntro";
import { ResumeModal } from "./components/home/ResumeModal";
import { ProjectsSection } from "./components/sections/ProjectsSection";
import { AboutSection } from "./components/sections/AboutSection";
import { ContactSection } from "./components/sections/ContactSection";

export default function HomePage() {
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const resumeTriggerRef = useRef<HTMLElement | null>(null);

  const openResume = (trigger: HTMLButtonElement) => {
    resumeTriggerRef.current = trigger;
    setIsResumeOpen(true);
  };

  return (
    <div className="overflow-x-hidden">
      <section id="home" className="scroll-mt-20">
        <HeroIntro onOpenResume={openResume} />
      </section>

      <ProjectsSection />
      <Capabilities />
      <AboutSection />
      <ContactSection />

      <ResumeModal
        open={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        returnFocusRef={resumeTriggerRef}
      />
    </div>
  );
}
