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
import { VOLUME_BAR_TIMEOUT_MS, clampVolume } from "./ipod-wheel";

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

  const volumeRef = useRef(1);
  const lastNonZeroVolumeRef = useRef(1);
  const isMutedRef = useRef(false);
  const volumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  const openVolumeBar = useCallback(() => {
    setIsVolumeBarOpen(true);
    scheduleVolumeBarClose();
  }, [scheduleVolumeBarClose]);

  useEffect(() => {
    return () => clearVolumeTimer();
  }, [clearVolumeTimer]);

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
  }, [cancelFade, clearVolumeTimer, fetchNonce, setSafeVolume]);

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
      cancelFade();
      volumeRef.current = clamped;
      if (clamped > 0) {
        lastNonZeroVolumeRef.current = clamped;
      }
      setVolume(clamped);

      if (audioRef.current) {
        setSafeVolume(audioRef.current, clamped);
      }

      if (clamped > 0 && isMutedRef.current) {
        isMutedRef.current = false;
        setIsMuted(false);
      }

      openVolumeBar();
    },
    [cancelFade, openVolumeBar, setSafeVolume],
  );

  const handleToggleMute = useCallback(() => {
    if (status !== "ready" || !currentTrack) return;

    if (isMutedRef.current || volumeRef.current === 0) {
      isMutedRef.current = false;
      setIsMuted(false);
      if (volumeRef.current === 0) {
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
      <div className="rounded-[28px] border border-border/70 bg-card p-4 shadow-xl shadow-black/20 ring-1 ring-inset ring-foreground/5 dark:shadow-black/45">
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
                    onPointerDown={() => setVolumeBarPin("pointer", true)}
                    onPointerUp={() => setVolumeBarPin("pointer", false)}
                    onPointerCancel={() => setVolumeBarPin("pointer", false)}
                  >
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={isMuted ? 0 : Math.round(volume * 100)}
                      onChange={handleVolumeSliderChange}
                      aria-label="Volume"
                      aria-valuetext={
                        isMuted || Math.round(volume * 100) === 0
                          ? "Muted"
                          : `${Math.round(volume * 100)}%`
                      }
                      className="h-11 -my-3.5 w-full cursor-pointer accent-primary"
                    />
                    <div className="mt-1 flex items-center justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
                      <span className="flex items-center gap-1">
                        {isMuted || Math.round(volume * 100) === 0 ? (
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
                        <span>
                          {isMuted ? "MUTED" : `${Math.round(volume * 100)}%`}
                        </span>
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
          <div className="relative flex size-48 items-center justify-center rounded-full border border-border/70 bg-secondary/90 shadow-inner">
            <button
              type="button"
              onClick={handleToggleMute}
              disabled={controlsDisabled}
              aria-label={isMuted ? "Unmute audio" : "Mute audio"}
              aria-pressed={isMuted}
              className="absolute top-1 left-1/2 flex min-h-11 min-w-11 -translate-x-1/2 items-center justify-center rounded-full text-secondary-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              {isMuted ? (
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
