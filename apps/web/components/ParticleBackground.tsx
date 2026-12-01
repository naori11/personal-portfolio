"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  directionX: number;
  directionY: number;
  size: number;
}

const NUM_PARTICLES = 70;
const CONNECTION_DISTANCE = 120;
const FALLBACK_COLOR = "#adb7cf";

function readParticleColor(): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue("--muted-foreground")
    .trim();
  return value || FALLBACK_COLOR;
}

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    );
    if (reducedMotionQuery?.matches) {
      return;
    }

    let rafId: number | null = null;
    let isDisposed = false;
    let particleColor = readParticleColor();
    let particles: Particle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const init = () => {
      particles = [];
      for (let i = 0; i < NUM_PARTICLES; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          directionX: (Math.random() - 0.5) * 0.5,
          directionY: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 2 + 0.5,
        });
      }
    };

    const stopAnimation = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const animate = () => {
      if (isDisposed || document.hidden || reducedMotionQuery?.matches) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const pI = particles[i];
        if (!pI) continue;

        if (pI.x > canvas.width || pI.x < 0) pI.directionX = -pI.directionX;
        if (pI.y > canvas.height || pI.y < 0) pI.directionY = -pI.directionY;
        pI.x += pI.directionX;
        pI.y += pI.directionY;

        ctx.beginPath();
        ctx.arc(pI.x, pI.y, pI.size, 0, Math.PI * 2);
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = particleColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const pJ = particles[j];
          if (!pJ) continue;

          const dx = pI.x - pJ.x;
          const dy = pI.y - pJ.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < CONNECTION_DISTANCE) {
            ctx.beginPath();
            ctx.globalAlpha = (1 - distance / CONNECTION_DISTANCE) * 0.22;
            ctx.strokeStyle = particleColor;
            ctx.lineWidth = 0.5;
            ctx.moveTo(pI.x, pI.y);
            ctx.lineTo(pJ.x, pJ.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (
        isDisposed ||
        document.hidden ||
        reducedMotionQuery?.matches ||
        rafId !== null
      ) {
        return;
      }
      rafId = requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAnimation();
      } else {
        startAnimation();
      }
    };

    const handleReducedMotionChange = () => {
      if (reducedMotionQuery?.matches) {
        stopAnimation();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      } else {
        startAnimation();
      }
    };

    const themeObserver = new MutationObserver(() => {
      particleColor = readParticleColor();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery?.addEventListener?.("change", handleReducedMotionChange);

    resize();
    init();
    startAnimation();

    return () => {
      isDisposed = true;
      stopAnimation();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery?.removeEventListener?.(
        "change",
        handleReducedMotionChange,
      );
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10"
      aria-hidden="true"
    />
  );
}
