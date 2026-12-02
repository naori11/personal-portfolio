"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowCounterClockwiseIcon,
  MusicNotesIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SpeakerHighIcon,
  SpeakerLowIcon,
  SpeakerSlashIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "cn";
import { easings } from "../../../lib/motion";
import {
  VOLUME_BAR_TIMEOUT_MS,
  WHEEL_DRAG_THRESHOLD_PX,
  WHEEL_STEP_VOLUME,
  applyWheelAngleDelta,
  clampVolume,
  computeAngleFromCenter,
  getWheelStepFromDeltaY,
  isPointInWheelRing,
  normalizeAngleDelta,
} from "./ipod-wheel";

const FADE_OUT_MS = 160;
const FADE_IN_MS = 220;

const trackSlideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 14,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -14,
  }),
};

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  previewUrl: string;
  durationSec: number;
  note: string;
}

type PlayerStatus = "loading" | "ready" | "error";

export function formatTrackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatTrackCounter(index: number, total: number): string {
  if (total <= 0) return "00 / 00";
  return `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

export function IpodPlayer() {
  const shouldReduceMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldPlayOnTrackChangeRef = useRef(false);
  const playRequestIdRef = useRef(0);
  const pendingIndexRef = useRef(0);
  const fadeFrameRef = useRef<number | null>(null);
  const fadeSessionRef = useRef(0);

  const [status, setStatus] = useState<PlayerStatus>("loading");
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<-1 | 1>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [brokenArtworkIds, setBrokenArtworkIds] = useState<
    Record<string, boolean>
  >({});
  const [fetchNonce, setFetchNonce] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isVolumeBarOpen, setIsVolumeBarOpen] = useState(false);
  const [isWheelScrubbing, setIsWheelScrubbing] = useState(false);

  const volumeRef = useRef(1);
  const lastNonZeroVolumeRef = useRef(1);
  const isMutedRef = useRef(false);
  const volumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerPinCleanupRef = useRef<(() => void) | null>(null);
  const wheelDragCleanupRef = useRef<(() => void) | null>(null);
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const suppressNextClickRef = useRef(false);
  const suppressClickResetTimeoutRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const wheelDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastAngle: number;
    isScrubbing: boolean;
    centerX: number;
    centerY: number;
  } | null>(null);
  const volumeBarPinsRef = useRef({
    hover: false,
    focus: false,
    pointer: false,
    wheelDrag: false,
  });

  const currentTrack = tracks[currentIndex] ?? null;

  const cancelFade = useCallback(() => {
    fadeSessionRef.current += 1;
    if (
      fadeFrameRef.current !== null &&
      typeof cancelAnimationFrame === "function"
    ) {
      cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const setSafeVolume = useCallback(
    (audio: HTMLAudioElement, value: number) => {
      try {
        audio.volume = Math.max(0, Math.min(1, value));
      } catch {
        // Ignore read-only volume platforms (e.g. iOS Safari)
      }
    },
    [],
  );

  const clearVolumeTimer = useCallback(() => {
    if (volumeTimerRef.current !== null) {
      clearTimeout(volumeTimerRef.current);
      volumeTimerRef.current = null;
    }
  }, []);

  const isVolumeBarPinned = useCallback(() => {
    const pins = volumeBarPinsRef.current;
    return pins.hover || pins.focus || pins.pointer || pins.wheelDrag;
  }, []);

  const scheduleVolumeBarClose = useCallback(() => {
    clearVolumeTimer();
    if (isVolumeBarPinned()) return;
    volumeTimerRef.current = setTimeout(() => {
      volumeTimerRef.current = null;
      setIsVolumeBarOpen(false);
    }, VOLUME_BAR_TIMEOUT_MS);
  }, [clearVolumeTimer, isVolumeBarPinned]);

  const setVolumeBarPin = useCallback(
    (source: "hover" | "focus" | "pointer" | "wheelDrag", pinned: boolean) => {
      volumeBarPinsRef.current[source] = pinned;
      if (isVolumeBarPinned()) {
        clearVolumeTimer();
        return;
      }
      scheduleVolumeBarClose();
    },
    [clearVolumeTimer, isVolumeBarPinned, scheduleVolumeBarClose],
  );

  const clearVolumeBarPointerListeners = useCallback(() => {
    pointerPinCleanupRef.current?.();
    pointerPinCleanupRef.current = null;
  }, []);

  const clearWheelDragListeners = useCallback(() => {
    wheelDragCleanupRef.current?.();
    wheelDragCleanupRef.current = null;
  }, []);

  const openVolumeBar = useCallback(() => {
    setIsVolumeBarOpen(true);
    scheduleVolumeBarClose();
  }, [scheduleVolumeBarClose]);

  const handleVolumeBarPointerDown = useCallback(() => {
    clearVolumeBarPointerListeners();
    setVolumeBarPin("pointer", true);

    if (typeof window === "undefined") return;

    const handleWindowPointerEnd = () => {
      clearVolumeBarPointerListeners();
      setVolumeBarPin("pointer", false);
    };

    window.addEventListener("pointerup", handleWindowPointerEnd, {
      once: true,
    });
    window.addEventListener("pointercancel", handleWindowPointerEnd, {
      once: true,
    });

    pointerPinCleanupRef.current = () => {
      window.removeEventListener("pointerup", handleWindowPointerEnd);
      window.removeEventListener("pointercancel", handleWindowPointerEnd);
    };
  }, [clearVolumeBarPointerListeners, setVolumeBarPin]);

  const handleVolumeBarPointerEnd = useCallback(() => {
    clearVolumeBarPointerListeners();
    setVolumeBarPin("pointer", false);
  }, [clearVolumeBarPointerListeners, setVolumeBarPin]);

  useEffect(() => {
    return () => {
      clearVolumeTimer();
      clearVolumeBarPointerListeners();
      clearWheelDragListeners();
      if (suppressClickResetTimeoutRef.current !== null) {
        clearTimeout(suppressClickResetTimeoutRef.current);
      }
    };
  }, [
    clearVolumeBarPointerListeners,
    clearVolumeTimer,
    clearWheelDragListeners,
  ]);

  const fadeAudioVolume = useCallback(
    (
      audio: HTMLAudioElement,
      from: number,
      to: number,
      durationMs: number,
      onComplete?: () => void,
    ) => {
      cancelFade();
      const sessionId = fadeSessionRef.current;
      const clampedFrom = Math.max(0, Math.min(1, from));
      const clampedTo = Math.max(0, Math.min(1, to));
      setSafeVolume(audio, clampedFrom);

      if (
        durationMs <= 0 ||
        Math.abs(clampedTo - clampedFrom) < 0.01 ||
        typeof requestAnimationFrame !== "function" ||
        typeof performance === "undefined"
      ) {
        setSafeVolume(audio, clampedTo);
        onComplete?.();
        return;
      }

      const startTime = performance.now();

      const step = () => {
        if (fadeSessionRef.current !== sessionId) return;
        const progress = Math.min(
          1,
          (performance.now() - startTime) / durationMs,
        );
        const eased =
          progress < 0.5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        setSafeVolume(audio, clampedFrom + (clampedTo - clampedFrom) * eased);

        if (progress < 1) {
          fadeFrameRef.current = requestAnimationFrame(step);
        } else {
          fadeFrameRef.current = null;
          onComplete?.();
        }
      };

      fadeFrameRef.current = requestAnimationFrame(step);
    },
    [cancelFade, setSafeVolume],
  );

  useEffect(() => {
    return () => cancelFade();
  }, [cancelFade]);

  useEffect(() => {
    if (typeof fetch !== "function") {
      setStatus("error");
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadTracks() {
      cancelFade();
      clearVolumeBarPointerListeners();
      clearWheelDragListeners();
      wheelDragRef.current = null;
      setIsWheelScrubbing(false);
      volumeBarPinsRef.current = {
        hover: false,
        focus: false,
        pointer: false,
        wheelDrag: false,
      };
      clearVolumeTimer();
      setIsVolumeBarOpen(false);
      shouldPlayOnTrackChangeRef.current = false;
      pendingIndexRef.current = 0;
      if (audioRef.current) {
        setSafeVolume(audioRef.current, volumeRef.current);
      }
      setStatus("loading");
      try {
        const response = await fetch("/api/tracks", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        const payload = (await response.json()) as { tracks?: TrackItem[] };
        const loaded = Array.isArray(payload.tracks) ? payload.tracks : [];
        if (!active) return;

        if (loaded.length === 0) {
          setStatus("error");
          return;
        }

        setTracks(loaded);
        setCurrentIndex(0);
        setCurrentTime(0);
        setDuration(loaded[0]?.durationSec || 30);
        setStatus("ready");
      } catch (err) {
        if (!active) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
      }
    }

    void loadTracks();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    cancelFade,
    clearVolumeBarPointerListeners,
    clearVolumeTimer,
    clearWheelDragListeners,
    fetchNonce,
    setSafeVolume,
  ]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = isMuted;
  }, [isMuted]);

  const playAudioSafely = useCallback(
    (audio: HTMLAudioElement, options?: { fadeIn?: boolean }) => {
      const requestId = ++playRequestIdRef.current;
      if (options?.fadeIn) {
        fadeAudioVolume(audio, 0, volumeRef.current, FADE_IN_MS);
      } else {
        cancelFade();
        setSafeVolume(audio, volumeRef.current);
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          if (playRequestIdRef.current !== requestId) return;
          if (err instanceof DOMException && err.name === "AbortError") return;
          cancelFade();
          setSafeVolume(audio, volumeRef.current);
          setIsPlaying(false);
        });
      }
    },
    [cancelFade, fadeAudioVolume, setSafeVolume],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    pendingIndexRef.current = currentIndex;
    setCurrentTime(0);
    setDuration(currentTrack.durationSec || 30);

    if (!shouldPlayOnTrackChangeRef.current) return;
    shouldPlayOnTrackChangeRef.current = false;

    playAudioSafely(audio, { fadeIn: true });
  }, [currentIndex, currentTrack, playAudioSafely]);

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (status !== "ready" || !currentTrack || !audio) return;

    if (isPlaying) {
      cancelFade();
      pendingIndexRef.current = currentIndex;
      shouldPlayOnTrackChangeRef.current = false;
      playRequestIdRef.current += 1;
      audio.pause();
      setSafeVolume(audio, volumeRef.current);
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    playAudioSafely(audio, { fadeIn: true });
  }, [
    cancelFade,
    currentIndex,
    currentTrack,
    isPlaying,
    playAudioSafely,
    setSafeVolume,
    status,
  ]);

  const handleStepTrack = useCallback(
    (delta: -1 | 1) => {
      if (status !== "ready" || tracks.length <= 1) return;

      const nextIndex =
        (pendingIndexRef.current + delta + tracks.length) % tracks.length;
      pendingIndexRef.current = nextIndex;
      setSlideDirection(delta);

      const audio = audioRef.current;
      if (!isPlaying || !audio) {
        cancelFade();
        shouldPlayOnTrackChangeRef.current = false;
        setCurrentIndex(nextIndex);
        return;
      }

      const currentVolume = Number.isFinite(audio.volume) ? audio.volume : 1;
      fadeAudioVolume(audio, currentVolume, 0, FADE_OUT_MS, () => {
        shouldPlayOnTrackChangeRef.current = true;
        setCurrentIndex(nextIndex);
      });
    },
    [cancelFade, fadeAudioVolume, isPlaying, status, tracks.length],
  );

  const applyVolume = useCallback(
    (nextVolume: number) => {
      const clamped = clampVolume(nextVolume);
      const normalized = clamped < 0.005 ? 0 : clamped;
      cancelFade();
      pendingIndexRef.current = currentIndex;
      volumeRef.current = normalized;
      if (Math.round(normalized * 100) > 0) {
        lastNonZeroVolumeRef.current = normalized;
      }
      setVolume(normalized);

      if (audioRef.current) {
        setSafeVolume(audioRef.current, normalized);
      }

      if (normalized > 0 && isMutedRef.current) {
        isMutedRef.current = false;
        setIsMuted(false);
      }

      openVolumeBar();
    },
    [cancelFade, currentIndex, openVolumeBar, setSafeVolume],
  );

  const handleToggleMute = useCallback(() => {
    if (status !== "ready" || !currentTrack) return;

    if (isMutedRef.current || Math.round(volumeRef.current * 100) === 0) {
      isMutedRef.current = false;
      setIsMuted(false);
      if (Math.round(volumeRef.current * 100) === 0) {
        applyVolume(lastNonZeroVolumeRef.current || 1);
      } else {
        openVolumeBar();
      }
      return;
    }

    isMutedRef.current = true;
    setIsMuted(true);
    openVolumeBar();
  }, [applyVolume, currentTrack, openVolumeBar, status]);

  const handleVolumeSliderChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextPercent = Number(event.target.value);
      applyVolume(nextPercent / 100);
    },
    [applyVolume],
  );

  const scheduleClickSuppressionReset = useCallback(() => {
    if (suppressClickResetTimeoutRef.current !== null) {
      clearTimeout(suppressClickResetTimeoutRef.current);
    }
    suppressClickResetTimeoutRef.current = setTimeout(() => {
      suppressNextClickRef.current = false;
      suppressClickResetTimeoutRef.current = null;
    }, 0);
  }, []);

  useEffect(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;

    const handleNativeWheel = (event: WheelEvent) => {
      if (status !== "ready" || !currentTrack) return;
      if (
        typeof document === "undefined" ||
        !wheel.contains(document.activeElement)
      ) {
        return;
      }

      const step = getWheelStepFromDeltaY(event.deltaY);
      if (step === 0) return;

      event.preventDefault();
      applyVolume(Math.round((volumeRef.current + step) * 100) / 100);
    };

    wheel.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => {
      wheel.removeEventListener("wheel", handleNativeWheel);
    };
  }, [applyVolume, currentTrack, status]);

  const finishWheelDrag = useCallback(
    (pointerId: number) => {
      const drag = wheelDragRef.current;
      if (!drag || drag.pointerId !== pointerId) return;

      clearWheelDragListeners();
      const wasScrubbing = drag.isScrubbing;
      wheelDragRef.current = null;
      setIsWheelScrubbing(false);

      if (wasScrubbing) {
        suppressNextClickRef.current = true;
        scheduleClickSuppressionReset();
        setVolumeBarPin("wheelDrag", false);

        const wheel = wheelRef.current;
        if (
          wheel &&
          typeof wheel.hasPointerCapture === "function" &&
          typeof wheel.releasePointerCapture === "function"
        ) {
          try {
            if (wheel.hasPointerCapture(pointerId)) {
              wheel.releasePointerCapture(pointerId);
            }
          } catch {
            // Ignore synthetic pointer capture cleanup errors
          }
        }
      }
    },
    [clearWheelDragListeners, scheduleClickSuppressionReset, setVolumeBarPin],
  );

  const handleWheelPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (status !== "ready" || !currentTrack) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;

      const wheel = wheelRef.current;
      if (!wheel) return;

      const rect = wheel.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const outerRadius = rect.width / 2;
      const innerRadius = rect.width / 6;

      if (!isPointInWheelRing(dx, dy, innerRadius, outerRadius)) return;

      clearWheelDragListeners();
      suppressNextClickRef.current = false;
      const pointerId = event.pointerId;
      wheelDragRef.current = {
        pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastAngle: computeAngleFromCenter(dx, dy),
        isScrubbing: false,
        centerX,
        centerY,
      };

      if (typeof window === "undefined") return;

      const handleWindowPointerEnd = (windowEvent: PointerEvent) => {
        if (windowEvent.pointerId !== pointerId) return;
        finishWheelDrag(pointerId);
      };

      window.addEventListener("pointerup", handleWindowPointerEnd, {
        once: true,
      });
      window.addEventListener("pointercancel", handleWindowPointerEnd, {
        once: true,
      });

      wheelDragCleanupRef.current = () => {
        window.removeEventListener("pointerup", handleWindowPointerEnd);
        window.removeEventListener("pointercancel", handleWindowPointerEnd);
      };
    },
    [clearWheelDragListeners, currentTrack, finishWheelDrag, status],
  );

  const handleWheelPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = wheelDragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      if (!drag.isScrubbing) {
        const moved = Math.hypot(
          event.clientX - drag.startX,
          event.clientY - drag.startY,
        );
        if (moved < WHEEL_DRAG_THRESHOLD_PX) return;

        drag.isScrubbing = true;
        setIsWheelScrubbing(true);
        setVolumeBarPin("wheelDrag", true);

        if (typeof event.currentTarget.setPointerCapture === "function") {
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Ignore synthetic test events without active pointer capture state
          }
        }
      }

      const nextAngle = computeAngleFromCenter(
        event.clientX - drag.centerX,
        event.clientY - drag.centerY,
      );
      const deltaAngle = normalizeAngleDelta(nextAngle - drag.lastAngle);
      drag.lastAngle = nextAngle;

      if (Math.abs(deltaAngle) > 0) {
        applyVolume(applyWheelAngleDelta(volumeRef.current, deltaAngle));
      }
    },
    [applyVolume, setVolumeBarPin],
  );

  const endWheelDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      finishWheelDrag(event.pointerId);
    },
    [finishWheelDrag],
  );

  const handleWheelClickCapture = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!suppressNextClickRef.current) return;
      suppressNextClickRef.current = false;
      if (suppressClickResetTimeoutRef.current !== null) {
        clearTimeout(suppressClickResetTimeoutRef.current);
        suppressClickResetTimeoutRef.current = null;
      }
      event.preventDefault();
      event.stopPropagation();
    },
    [],
  );

  const handleWheelKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (status !== "ready" || !currentTrack) return;

      if (
        event.key === "ArrowUp" ||
        event.key === "ArrowRight" ||
        event.key === "VolumeUp"
      ) {
        event.preventDefault();
        applyVolume(
          Math.round((volumeRef.current + WHEEL_STEP_VOLUME) * 100) / 100,
        );
      } else if (
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "VolumeDown"
      ) {
        event.preventDefault();
        applyVolume(
          Math.round((volumeRef.current - WHEEL_STEP_VOLUME) * 100) / 100,
        );
      }
    },
    [applyVolume, currentTrack, status],
  );

  const handleSeek = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextTime = Number(event.target.value);
      setCurrentTime(nextTime);
      if (audioRef.current) {
        audioRef.current.currentTime = nextTime;
      }
    },
    [],
  );

  const handleEnded = useCallback(() => {
    cancelFade();
    if (tracks.length === 0) {
      setIsPlaying(false);
      return;
    }

    if (currentIndex < tracks.length - 1) {
      const nextIndex = currentIndex + 1;
      pendingIndexRef.current = nextIndex;
      setSlideDirection(1);
      shouldPlayOnTrackChangeRef.current = true;
      setCurrentIndex(nextIndex);
      return;
    }

    playRequestIdRef.current += 1;
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setSafeVolume(audioRef.current, volumeRef.current);
    }
  }, [cancelFade, currentIndex, setSafeVolume, tracks.length]);

  const handleRetry = useCallback(() => {
    setFetchNonce((n) => n + 1);
  }, []);

  const controlsDisabled = status !== "ready" || !currentTrack;
  const statusLabel =
    status === "loading"
      ? "LOADING"
      : status === "error"
        ? "OFFLINE"
        : isPlaying
          ? "NOW PLAYING"
          : "STANDBY";

  const showArtwork =
    Boolean(currentTrack?.artworkUrl) &&
    !(currentTrack && brokenArtworkIds[currentTrack.id]);

  const volumePercent = Math.round(volume * 100);
  const effectiveVolumePercent = isMuted ? 0 : volumePercent;
  const isEffectivelyMuted = isMuted || volumePercent === 0;

  return (
    <div
      role="region"
      aria-label="Favorite tracks player"
      className="mx-auto w-full max-w-[296px]"
    >
      <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-tertiary">
        Songs On-Repeat // Favorite Tracks
      </p>

      {/* Portfolio-tinted iPod Classic Chassis */}
      <div className="rounded-[28px] border border-border/70 bg-card p-4 shadow-lg shadow-black/10 ring-1 ring-inset ring-foreground/5 dark:shadow-xl dark:shadow-black/45">
        {/* Recessed LCD Screen */}
        <div className="rounded-xl border border-border/60 bg-background p-3 shadow-inner">
          <div className="flex items-center justify-between border-b border-border/40 pb-1.5 font-mono text-[10px] uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-foreground">
              {status === "error" ? (
                <WarningCircleIcon
                  className="size-3 text-destructive"
                  aria-hidden="true"
                />
              ) : status === "loading" ? (
                <MusicNotesIcon
                  className="size-3 text-tertiary"
                  aria-hidden="true"
                />
              ) : isPlaying ? (
                <PlayIcon
                  weight="fill"
                  className="size-2.5 text-tertiary"
                  aria-hidden="true"
                />
              ) : (
                <PauseIcon
                  weight="fill"
                  className="size-2.5 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span>{statusLabel}</span>
            </span>

            <span className="flex items-center gap-1.5 tabular-nums text-muted-foreground">
              <span>{formatTrackCounter(currentIndex, tracks.length)}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  isPlaying
                    ? "bg-tertiary"
                    : status === "error"
                      ? "bg-destructive"
                      : "bg-muted-foreground/50",
                  isPlaying && !shouldReduceMotion && "animate-pulse",
                )}
              />
            </span>
          </div>

          <div className="min-h-[118px]">
            {status === "loading" && (
              <div className="flex h-[118px] flex-col justify-center gap-2.5">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "size-14 shrink-0 rounded-md bg-secondary",
                      !shouldReduceMotion && "animate-pulse",
                    )}
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3.5 w-3/4 rounded bg-secondary" />
                    <div className="h-3 w-1/2 rounded bg-secondary/70" />
                  </div>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  LOADING TRACKS...
                </p>
              </div>
            )}

            {status === "error" && (
              <div className="flex h-[118px] flex-col items-center justify-center gap-2 text-center">
                <p className="font-mono text-xs text-muted-foreground">
                  Preview unavailable
                </p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border bg-secondary px-4 font-mono text-xs text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowCounterClockwiseIcon
                    className="size-3.5"
                    aria-hidden="true"
                  />
                  Retry
                </button>
              </div>
            )}

            {status === "ready" && currentTrack && (
              <>
                <div className="overflow-hidden">
                  <AnimatePresence
                    mode="wait"
                    initial={false}
                    custom={slideDirection}
                  >
                    <motion.div
                      key={currentTrack.id}
                      data-testid="ipod-track-stage"
                      data-slide-direction={slideDirection}
                      custom={slideDirection}
                      variants={
                        shouldReduceMotion ? undefined : trackSlideVariants
                      }
                      initial={shouldReduceMotion ? false : "enter"}
                      animate="center"
                      exit={shouldReduceMotion ? undefined : "exit"}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.2, ease: easings.easeOutExpo }
                      }
                      className="flex items-start gap-3 pt-2.5"
                    >
                      <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/50 bg-secondary">
                        {showArtwork ? (
                          <Image
                            src={currentTrack.artworkUrl}
                            alt={`${currentTrack.title} album cover`}
                            width={56}
                            height={56}
                            unoptimized
                            className="size-full object-cover"
                            onError={() =>
                              setBrokenArtworkIds((prev) => ({
                                ...prev,
                                [currentTrack.id]: true,
                              }))
                            }
                          />
                        ) : (
                          <MusicNotesIcon
                            className="size-6 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-heading text-sm font-bold leading-tight text-foreground">
                          {currentTrack.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {currentTrack.artist}
                        </p>
                        {currentTrack.note && (
                          <p className="mt-1 line-clamp-2 font-mono text-[10px] leading-snug text-tertiary">
                            {currentTrack.note}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {isVolumeBarOpen ? (
                  <div
                    data-testid="ipod-volume-bar"
                    className="mt-2"
                    onMouseEnter={() => setVolumeBarPin("hover", true)}
                    onMouseLeave={() => setVolumeBarPin("hover", false)}
                    onFocus={() => setVolumeBarPin("focus", true)}
                    onBlur={(e) => {
                      if (
                        !e.currentTarget.contains(
                          e.relatedTarget as Node | null,
                        )
                      ) {
                        setVolumeBarPin("focus", false);
                      }
                    }}
                    onPointerDown={handleVolumeBarPointerDown}
                    onPointerUp={handleVolumeBarPointerEnd}
                    onPointerCancel={handleVolumeBarPointerEnd}
                  >
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={effectiveVolumePercent}
                      onChange={handleVolumeSliderChange}
                      aria-label="Volume"
                      aria-valuetext={
                        isEffectivelyMuted ? "Muted" : `${volumePercent}%`
                      }
                      className="h-11 -my-3.5 w-full cursor-pointer accent-primary"
                    />
                    <div className="mt-1 flex items-center justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
                      <span className="flex items-center gap-1">
                        {isEffectivelyMuted ? (
                          <SpeakerSlashIcon
                            className="size-3"
                            aria-hidden="true"
                          />
                        ) : (
                          <SpeakerLowIcon
                            className="size-3"
                            aria-hidden="true"
                          />
                        )}
                        <span>VOL</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span>{isMuted ? "MUTED" : `${volumePercent}%`}</span>
                        <SpeakerHighIcon
                          className="size-3"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                ) : (
                  <div data-testid="ipod-seek-bar" className="mt-2">
                    <input
                      type="range"
                      min={0}
                      max={duration || 30}
                      step={0.1}
                      value={Math.min(currentTime, duration || 30)}
                      onChange={handleSeek}
                      aria-label="Seek track position"
                      className="h-11 -my-3.5 w-full cursor-pointer accent-primary"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
                      <span>{formatTrackTime(currentTime)}</span>
                      <span>{formatTrackTime(duration)}</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Tactile Click Wheel */}
        <div className="mt-5 flex justify-center">
          <div
            ref={wheelRef}
            data-testid="ipod-click-wheel"
            onPointerDown={handleWheelPointerDown}
            onPointerMove={handleWheelPointerMove}
            onPointerUp={endWheelDrag}
            onPointerCancel={endWheelDrag}
            onClickCapture={handleWheelClickCapture}
            onKeyDown={handleWheelKeyDown}
            className={cn(
              "relative flex size-48 touch-none select-none items-center justify-center rounded-full border border-border/70 bg-secondary/90 shadow-inner transition-shadow",
              !controlsDisabled && "cursor-grab active:cursor-grabbing",
              isWheelScrubbing && "ring-1 ring-primary/40",
            )}
          >
            <button
              type="button"
              onClick={handleToggleMute}
              disabled={controlsDisabled}
              aria-label={isEffectivelyMuted ? "Unmute audio" : "Mute audio"}
              aria-pressed={isEffectivelyMuted}
              className="absolute top-1 left-1/2 flex min-h-11 min-w-11 -translate-x-1/2 items-center justify-center rounded-full text-secondary-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              {isEffectivelyMuted ? (
                <SpeakerSlashIcon className="size-4" aria-hidden="true" />
              ) : (
                <SpeakerHighIcon className="size-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleStepTrack(-1)}
              disabled={controlsDisabled}
              aria-label="Previous track"
              className="absolute top-1/2 left-1 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full text-secondary-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              <SkipBackIcon
                weight="fill"
                className="size-4"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => handleStepTrack(1)}
              disabled={controlsDisabled}
              aria-label="Next track"
              className="absolute top-1/2 right-1 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full text-secondary-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              <SkipForwardIcon
                weight="fill"
                className="size-4"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={controlsDisabled}
              aria-label={isPlaying ? "Pause track" : "Play track"}
              className="absolute bottom-1 left-1/2 flex min-h-11 min-w-11 -translate-x-1/2 items-center justify-center rounded-full text-secondary-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              {isPlaying ? (
                <PauseIcon
                  weight="fill"
                  className="size-4"
                  aria-hidden="true"
                />
              ) : (
                <PlayIcon weight="fill" className="size-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={controlsDisabled}
              aria-label={
                isPlaying ? "Pause current track" : "Play current track"
              }
              className={cn(
                "flex size-16 min-h-11 min-w-11 items-center justify-center rounded-full border border-border/70 bg-card shadow-sm transition-transform active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40",
                isPlaying && "ring-2 ring-primary/40",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-2.5 rounded-full transition-colors",
                  isPlaying ? "bg-primary" : "bg-muted-foreground/40",
                )}
              />
            </button>
          </div>
        </div>

        <div className="sr-only" aria-live="polite">
          {status === "ready" && currentTrack
            ? `${isPlaying ? "Playing" : "Selected"}: ${currentTrack.title} by ${currentTrack.artist}`
            : ""}
        </div>

        <audio
          ref={audioRef}
          src={currentTrack?.previewUrl || undefined}
          preload="metadata"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (
              Number.isFinite(e.currentTarget.duration) &&
              e.currentTarget.duration > 0
            ) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onEnded={handleEnded}
          onError={() => {
            cancelFade();
            if (audioRef.current) {
              setSafeVolume(audioRef.current, volumeRef.current);
            }
            setIsPlaying(false);
          }}
        />
      </div>
    </div>
  );
}
