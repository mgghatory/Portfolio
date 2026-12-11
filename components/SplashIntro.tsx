"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUiSound } from "@/components/SoundProvider";
import { PROFILE } from "@/data/portfolio";
import { cn } from "@/lib/utils";

type SplashPhase = "idle" | "awaiting-gesture" | "playing" | "exiting";

const SESSION_KEY = "mg-splash-seen";
const AUDIO_SRC = "/audio/splash-intro.mp3";
const VISUAL_HOLD_MS = 3650;
const EXIT_SETTLE_MS = 720;

const WAVEFORM_BARS = [
  { delay: 0.0, peak: 18 },
  { delay: 0.12, peak: 26 },
  { delay: 0.24, peak: 32 },
  { delay: 0.16, peak: 22 },
  { delay: 0.08, peak: 16 },
];

export function SplashIntro() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { soundEnabled, mounted: soundMounted } = useUiSound();

  const [phase, setPhase] = useState<SplashPhase>("idle");
  const [mutedDuringPlay, setMutedDuringPlay] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const hasAutoTriggeredRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const markSeen = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const getAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const audio = new Audio(AUDIO_SRC);
      audio.preload = "auto";
      audio.volume = 0.85;
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const startPlayingVisuals = useCallback(() => {
    clearTimers();
    setPhase("playing");

    // Dissolve visual overlay at 3.65s so the 4.35s-6.03s audio tail fades out over the Hero
    holdTimerRef.current = window.setTimeout(() => {
      setPhase("exiting");
      exitTimerRef.current = window.setTimeout(() => {
        setPhase("idle");
      }, EXIT_SETTLE_MS);
    }, VISUAL_HOLD_MS);
  }, [clearTimers]);

  const handleSkip = useCallback(() => {
    clearTimers();
    markSeen();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPhase("idle");
  }, [clearTimers, markSeen]);

  const handleEnterWithAudio = useCallback(() => {
    markSeen();
    if (soundEnabled) {
      const audio = getAudio();
      if (audio) {
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          void playPromise
            .then(() => {
              setMutedDuringPlay(false);
            })
            .catch(() => {
              setMutedDuringPlay(true);
            });
        } else {
          setMutedDuringPlay(false);
        }
      }
    } else {
      setMutedDuringPlay(true);
    }
    startPlayingVisuals();
  }, [getAudio, markSeen, soundEnabled, startPlayingVisuals]);

  // Initial mount trigger (once per session on '/', or forced via ?intro=1)
  useEffect(() => {
    if (!soundMounted || hasAutoTriggeredRef.current) return;
    hasAutoTriggeredRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const forceIntro = params.get("intro") === "1";

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (!forceIntro && (pathname !== "/" || alreadySeen)) {
      return;
    }

    if (prefersReducedMotion) {
      markSeen();
      return;
    }

    if (!soundEnabled) {
      markSeen();
      setMutedDuringPlay(true);
      startPlayingVisuals();
      return;
    }

    const audio = getAudio();
    if (!audio) {
      markSeen();
      setMutedDuringPlay(true);
      startPlayingVisuals();
      return;
    }

    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      void playPromise
        .then(() => {
          setMutedDuringPlay(false);
          markSeen();
          startPlayingVisuals();
        })
        .catch(() => {
          // Browser blocked unprompted autoplay -> present crisp interactive entry screen
          setPhase("awaiting-gesture");
        });
    } else {
      setMutedDuringPlay(false);
      markSeen();
      startPlayingVisuals();
    }
  }, [
    getAudio,
    markSeen,
    pathname,
    prefersReducedMotion,
    soundEnabled,
    soundMounted,
    startPlayingVisuals,
  ]);

  // Listen for Command Palette "Replay Intro" event
  useEffect(() => {
    const onReplay = () => {
      if (prefersReducedMotion) return;
      handleEnterWithAudio();
    };
    window.addEventListener("devops:replay-intro", onReplay);
    return () => window.removeEventListener("devops:replay-intro", onReplay);
  }, [handleEnterWithAudio, prefersReducedMotion]);

  // Keyboard shortcuts while splash is visible
  useEffect(() => {
    if (phase !== "awaiting-gesture" && phase !== "playing") return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleSkip();
        return;
      }
      if (
        phase === "awaiting-gesture" &&
        (e.key === "Enter" || e.key === " ")
      ) {
        e.preventDefault();
        handleEnterWithAudio();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleEnterWithAudio, handleSkip, phase]);

  // Lock scroll & hide scrollbars whenever splash overlay is active (including exit dissolve)
  useEffect(() => {
    if (phase === "idle") return;

    const htmlEl = document.documentElement;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    htmlEl.classList.add("splash-scroll-lock");
    htmlEl.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      htmlEl.classList.remove("splash-scroll-lock");
      htmlEl.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [phase]);

  // Clean up timers on unmount (do NOT pause audio so tail completes if layout updates)
  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const isOverlayOpen = phase === "awaiting-gesture" || phase === "playing";

  return (
    <AnimatePresence>
      {phase === "awaiting-gesture" && (
        <motion.div
          key="splash-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio audio introduction"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          onClick={handleEnterWithAudio}
          className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center overflow-hidden px-6 select-none cursor-pointer"
        >
          {/* Ambient glow & grid */}
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-25"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute h-[380px] w-[380px] sm:h-[520px] sm:w-[520px] rounded-full bg-primary/15 dark:bg-primary/20 blur-[120px]"
            aria-hidden="true"
          />

          {/* Top-right Skip button */}
          <div className="absolute top-5 right-5 z-20">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleSkip();
              }}
              className="rounded-xl gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
            >
              Skip
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center max-w-md space-y-6">
            <Badge
              variant="outline"
              className="rounded-full px-3 py-1 font-mono text-[11px] border-border bg-card/80 backdrop-blur-md gap-2"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {PROFILE.cloudRegion} · ready
            </Badge>

            {/* Breathing Monogram */}
            <div className="relative flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.15, 0.45] }}
                transition={{
                  duration: 2.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 rounded-2xl bg-primary/30 blur-md"
                aria-hidden="true"
              />
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-mono font-bold text-2xl shadow-2xl ring-1 ring-white/20 flex items-center justify-center">
                {PROFILE.initials}
              </div>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {PROFILE.name}
              </h2>
              <p className="font-mono text-xs sm:text-sm text-muted-foreground">
                {PROFILE.role}
              </p>
            </div>

            <Button
              type="button"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                handleEnterWithAudio();
              }}
              className="rounded-full px-7 h-11 gap-2.5 shadow-lg shadow-primary/25 font-medium"
            >
              <Volume2 className="h-4 w-4" />
              Enter Experience
              <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="text-[11px] font-mono text-muted-foreground/80">
              Click anywhere or press Enter for audio intro
            </p>
          </div>
        </motion.div>
      )}

      {phase === "playing" && (
        <motion.div
          key="splash-playing"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio launch sequence"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.03,
            transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center overflow-hidden px-6 select-none"
        >
          {/* Architectural grid + expanding cobalt glow */}
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-25"
            aria-hidden="true"
          />
          <motion.div
            initial={{ scale: 0.55, opacity: 0.15 }}
            animate={{ scale: 1.15, opacity: 0.3 }}
            transition={{ duration: 3.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute h-[420px] w-[420px] sm:h-[580px] sm:w-[580px] rounded-full bg-primary/25 blur-[130px]"
            aria-hidden="true"
          />

          {/* Phase 1 (0.0s-1.2s): Optical light horizon */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: [0, 0.9, 0.35] }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 mx-auto w-full max-w-2xl h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
            aria-hidden="true"
          />

          {/* Top-right Skip button */}
          <div className="absolute top-5 right-5 z-20">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSkip}
              className="rounded-xl gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
            >
              Skip
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Top telemetry badge (0.15s) */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6, ease: "easeOut" }}
              className="mb-8"
            >
              <Badge
                variant="outline"
                className="rounded-full px-3 py-1 font-mono text-[11px] border-border bg-card/80 backdrop-blur-md gap-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {PROFILE.cloudRegion} · cluster ready
              </Badge>
            </motion.div>

            {/* Orbital rings + MG Monogram + Impact ring */}
            <div className="relative flex items-center justify-center w-48 h-48 sm:w-56 sm:h-56">
              {/* Dual concentric SVG orbital rings (0.0s-1.4s) */}
              <svg
                viewBox="0 0 220 220"
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="splash-cobalt-grad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="100%" stopColor="#3B82F6" />
                  </linearGradient>
                </defs>
                <motion.circle
                  cx="110"
                  cy="110"
                  r="98"
                  fill="none"
                  stroke="url(#splash-cobalt-grad)"
                  strokeOpacity="0.45"
                  strokeWidth="1.25"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: 1.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
                <motion.circle
                  cx="110"
                  cy="110"
                  r="76"
                  fill="none"
                  stroke="url(#splash-cobalt-grad)"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    delay: 0.2,
                    duration: 1.3,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </svg>

              {/* Phase 3 (2.15s): Expanding radial peak impact pulse ring */}
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 2.1, opacity: [0, 0.55, 0] }}
                transition={{
                  delay: 2.15,
                  duration: 1.1,
                  ease: "easeOut",
                }}
                className="pointer-events-none absolute w-24 h-24 rounded-full border border-primary/70"
                aria-hidden="true"
              />

              {/* Phase 2 (0.9s): MG Cobalt-Indigo Glass Monogram */}
              <motion.div
                initial={{ scale: 0.78, opacity: 0, filter: "blur(8px)" }}
                animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                transition={{
                  delay: 0.9,
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-mono font-bold text-2xl sm:text-3xl shadow-2xl ring-1 ring-white/25 flex items-center justify-center overflow-hidden"
              >
                <span className="relative z-10">{PROFILE.initials}</span>

                {/* 1.5s Diagonal specular sheen sweep */}
                <motion.div
                  initial={{ x: "-130%" }}
                  animate={{ x: "170%" }}
                  transition={{
                    delay: 1.5,
                    duration: 0.9,
                    ease: "easeInOut",
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  aria-hidden="true"
                />
              </motion.div>
            </div>

            {/* Audio-synced reactive waveform pill */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-2 mb-6 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/75 backdrop-blur-md px-3 py-1.5"
            >
              {mutedDuringPlay ? (
                <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              )}
              <div className="flex items-center gap-1 h-4" aria-hidden="true">
                {WAVEFORM_BARS.map((bar, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ height: 4 }}
                    animate={
                      mutedDuringPlay
                        ? { height: 5 }
                        : { height: [5, bar.peak * 0.55, 6, bar.peak * 0.45, 5] }
                    }
                    transition={
                      mutedDuringPlay
                        ? undefined
                        : {
                            delay: bar.delay,
                            duration: 1.1,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }
                    }
                    className={cn(
                      "w-[3px] rounded-full",
                      mutedDuringPlay ? "bg-muted-foreground/50" : "bg-primary"
                    )}
                  />
                ))}
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {mutedDuringPlay ? "Muted" : "Init"}
              </span>
            </motion.div>

            {/* Phase 3 (2.15s-3.5s): Identity Reveal */}
            <div className="space-y-2 min-h-[76px]">
              <motion.h1
                initial={{ opacity: 0, y: 10, letterSpacing: "0.18em" }}
                animate={{ opacity: 1, y: 0, letterSpacing: "-0.025em" }}
                transition={{
                  delay: 2.15,
                  duration: 0.85,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground"
              >
                {PROFILE.name}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 2.45,
                  duration: 0.65,
                  ease: "easeOut",
                }}
                className="font-mono text-xs sm:text-sm text-muted-foreground uppercase tracking-wider"
              >
                {PROFILE.role}
              </motion.p>
            </div>

            {/* Sleek progress hairline */}
            <div
              className="mt-7 w-44 h-[2px] rounded-full bg-border overflow-hidden"
              aria-hidden="true"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  delay: 0.2,
                  duration: 3.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full w-full origin-left bg-gradient-to-r from-indigo-500 to-blue-500"
              />
            </div>
          </div>

          {/* Keep aria status polite while visible */}
          {isOverlayOpen && (
            <span className="sr-only" aria-live="polite">
              Loading portfolio for {PROFILE.name}
            </span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
