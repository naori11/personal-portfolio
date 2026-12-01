"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export function useScrollSpy(sectionIds: string[]) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] ?? "");
  const ratioMap = useRef<Map<string, number>>(new Map());
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionIdsRef = useRef(sectionIds);
  sectionIdsRef.current = sectionIds;

  const scrollToSection = useCallback((id: string) => {
    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth";

    const el = document.getElementById(id);
    if (!el) {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const ids = sectionIdsRef.current;
    const lastId = ids[ids.length - 1];
    const footer = document.querySelector("footer");
    if (id === lastId && footer) {
      const elTop = el.getBoundingClientRect().top + window.scrollY;
      const footerBottom =
        footer.getBoundingClientRect().bottom + window.scrollY;
      const scrollMarginTop =
        parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const headerHeight =
        document.querySelector("header")?.getBoundingClientRect().height ?? 64;
      const headingEl = el.querySelector("h2, h1") ?? el;
      const headingTop = headingEl.getBoundingClientRect().top + window.scrollY;

      const startTop = Math.max(0, elTop - scrollMarginTop);
      const footerVisibleTop = Math.max(0, footerBottom - window.innerHeight);

      // Show the footer immediately when navigating to the final section as
      // long as doing so keeps the section heading below the fixed header.
      if (
        footerBottom > elTop &&
        footerVisibleTop <= headingTop - headerHeight
      ) {
        window.scrollTo({
          top: Math.max(startTop, footerVisibleTop),
          behavior,
        });
        return;
      }
    }

    el.scrollIntoView({ behavior, block: "start" });
  }, []);

  useEffect(() => {
    const syncToHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash && sectionIdsRef.current.includes(hash)) {
        // Use requestAnimationFrame to let the DOM settle first
        requestAnimationFrame(() => {
          scrollToSection(hash);
        });
      }
    };

    syncToHash();
    window.addEventListener("hashchange", syncToHash);
    return () => window.removeEventListener("hashchange", syncToHash);
  }, [scrollToSection]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratioMap.current.set(entry.target.id, entry.intersectionRatio);
        }

        // Find the section with the highest intersection ratio
        let best = sectionIds[0]!;
        let bestRatio = 0;
        for (const [id, ratio] of ratioMap.current) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }

        // Bottom-of-page edge case: when at the very bottom, force last section
        const lastId = sectionIds[sectionIds.length - 1];
        if (
          lastId &&
          document.body.offsetHeight > window.innerHeight &&
          window.innerHeight + window.scrollY >= document.body.offsetHeight - 50
        ) {
          best = lastId;
        }

        setActiveSection(best);

        // Debounced hash sync
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
          const newHash = best === sectionIds[0] ? "/" : `#${best}`;
          if (window.location.hash !== `#${best}` && best !== sectionIds[0]) {
            window.history.replaceState(null, "", newHash);
          } else if (best === sectionIds[0] && window.location.hash) {
            window.history.replaceState(null, "", window.location.pathname);
          }
        }, 100);
      },
      {
        threshold: [0, 0.2, 0.4, 0.6],
        rootMargin: "-80px 0px 0px 0px",
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [sectionIds]);

  return { activeSection, scrollToSection };
}
