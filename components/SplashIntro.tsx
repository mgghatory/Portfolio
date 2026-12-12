"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CornerDownLeft, Sparkles, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";
import { useUiSound } from "@/components/SoundProvider";
import type { KubeOrbMode } from "@/components/three/KubeOrb";
import {
  CERTIFICATIONS,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio";
import { cn } from "@/lib/utils";

const KubeOrb = dynamic(
  () => import("@/components/three/KubeOrb").then((m) => m.KubeOrb),
  { ssr: false },
);

type SplashPhase = "idle" | "awaiting-gesture" | "playing" | "exiting";

const SESSION_KEY = "mg-splash-seen";
const AUDIO_SRC = "/audio/splash-intro.mp3";
const TYPED_COMMAND = "$ npx start @muhammadgamal";
const VISUAL_HOLD_MS = 3650;
const EXIT_SETTLE_MS = 720;

const TOTAL_TOOLS = Object.values(SKILL_CATEGORIES).flat().length;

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
  const { soundEnabled, mounted: soundMounted, setSoundEnabled } = useUiSound();

  const [phase, setPhase] = useState<SplashPhase>("idle");
  const [splashOrbMode, setSplashOrbMode] = useState<KubeOrbMode>("chrome");
  const [mutedDuringPlay, setMutedDuringPlay] = useState(false);
  const [typedLength, setTypedLength] = useState(TYPED_COMMAND.length);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const orbModeTimerRef = useRef<number | null>(null);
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
    if (orbModeTimerRef.current !== null) {
      window.clearTimeout(orbModeTimerRef.current);
      orbModeTimerRef.current = null;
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
    setSplashOrbMode("chrome");
    setPhase("playing");

    // Shift splash KubeOrb to GitOps 6-spoke K8s helm mode ahead of peak pulse
    orbModeTimerRef.current = window.setTimeout(() => {
      setSplashOrbMode("gitops");
    }, 1550);

    // Dissolve visual overlay at 3.65s so the 4.35s-6.03s audio tail fades out over Hero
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

  // Typewriter command reveal when waiting on the intro terminal
  useEffect(() => {
    if (phase !== "awaiting-gesture") return;
    if (prefersReducedMotion) {
      setTypedLength(TYPED_COMMAND.length);
      return;
    }
    setTypedLength(0);
    const id = window.setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= TYPED_COMMAND.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 1;
      });
    }, 34);
    return () => window.clearInterval(id);
  }, [phase, prefersReducedMotion]);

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

  // Listen for Footer / Menu "Replay Intro" ($ npx start @muhammadgamal)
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

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <AnimatePresence>
      {phase === "awaiting-gesture" && (
        <motion.div
          key="splash-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive DevOps Intro Terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.22 } }}
          className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center overflow-hidden px-4 sm:px-6 select-none"
        >
          {/* Subtle diffused prismatic liquid-chrome ambient aura behind terminal */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[340px] w-[420px] sm:h-[440px] sm:w-[620px] rounded-full opacity-25 dark:opacity-20 blur-[90px]"
            style={{
              background:
                "conic-gradient(from 90deg, rgba(56,189,248,0.45), rgba(192,132,252,0.45), rgba(253,230,138,0.35), rgba(110,231,183,0.45), rgba(56,189,248,0.45))",
            }}
          />

          {/* Centered adamperlis.com-inspired Morphing Liquid-Chrome Terminal */}
          <div className="relative z-10 w-full max-w-lg rounded-[1.5rem] p-[2px] overflow-hidden shadow-[0_30px_80px_-24px_rgba(0,0,0,0.24)]">
            <span aria-hidden="true" className="liquid-metal-ring opacity-75" />

            <div className="relative z-10 rounded-[calc(1.5rem-2px)] bg-card/95 backdrop-blur-2xl overflow-hidden border border-white/40 dark:border-white/10">
              {/* macOS Window Chrome */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/80 bg-muted/40">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/85" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/85" />
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  muhammad@gamal ~ zsh
                </span>
                <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                  {PROFILE.cloudRegion}
                </span>
              </div>

              {/* Typed Command Body */}
              <div className="p-5 sm:p-6 font-mono text-xs sm:text-sm space-y-2 text-left min-h-[126px]">
                <div className="text-muted-foreground">
                  # best with sound on
                </div>
                <div className="text-foreground font-medium flex items-center">
                  <span className="text-muted-foreground mr-2">~</span>
                  <span>{TYPED_COMMAND.slice(0, typedLength)}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block w-2 h-4 ml-1 bg-foreground animate-pulse"
                  />
                </div>
              </div>

              {/* Frosted Run Prompt Bar */}
              <div className="px-4 py-3 border-t border-border/80 bg-background/75 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-muted-foreground">
                  Press <kbd className="px-1.5 py-0.5 rounded bg-secondary text-foreground text-[11px]">return ⏎</kbd> to run
                </span>

                <LiquidMetalButton
                  type="button"
                  size="sm"
                  onClick={handleEnterWithAudio}
                  className="gap-1.5 font-mono"
                >
                  <span>Run</span>
                  <CornerDownLeft className="h-3.5 w-3.5" />
                </LiquidMetalButton>
              </div>
            </div>
          </div>

          {/* Floating Bottom Controls: Sound On/Off Pill & Skip intro */}
          <div className="fixed bottom-6 inset-x-0 z-20 px-5 flex items-center justify-center sm:justify-between max-w-5xl mx-auto">
            <span className="hidden sm:block w-20" aria-hidden="true" />

            <div className="inline-flex items-center gap-1 rounded-full border border-black/[0.06] dark:border-white/[0.1] bg-white/85 dark:bg-[#181816]/85 backdrop-blur-xl px-2 py-1 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.22)]">
              <span className="font-mono text-xs text-muted-foreground px-2">
                Sound
              </span>
              <button
                type="button"
                aria-pressed={soundEnabled}
                onClick={() => setSoundEnabled(true)}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-mono transition-colors",
                  soundEnabled
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                On
              </button>
              <button
                type="button"
                aria-pressed={!soundEnabled}
                onClick={() => setSoundEnabled(false)}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-mono transition-colors",
                  !soundEnabled
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Off
              </button>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="fixed bottom-6 right-5 sm:static font-mono text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
            >
              Skip intro
            </button>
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
          {/* Architectural grid + subtle emerald ambient glow */}
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-30"
            aria-hidden="true"
          />
          <motion.div
            initial={{ scale: 0.55, opacity: 0.12 }}
            animate={{ scale: 1.15, opacity: 0.24 }}
            transition={{ duration: 3.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute h-[420px] w-[420px] sm:h-[580px] sm:w-[580px] rounded-full bg-emerald-500/20 blur-[130px]"
            aria-hidden="true"
          />

          {/* Phase 1 (0.0s-1.2s): Optical light horizon */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: [0, 0.9, 0.35] }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 mx-auto w-full max-w-2xl h-px bg-gradient-to-r from-transparent via-emerald-600/70 dark:via-emerald-400/70 to-transparent"
            aria-hidden="true"
          />

          {/* Bottom-right Skip button matching adamperlis.com */}
          <div className="fixed bottom-6 right-5 z-20">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSkip}
              className="rounded-full gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
            >
              Skip intro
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
                className="rounded-full px-3 py-1 font-mono text-[11px] liquid-glass-pill gap-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                {PROFILE.cloudRegion} · ✔ {PROJECTS.length} systems · {TOTAL_TOOLS} tools · {CERTIFICATIONS.length} certs
              </Badge>
            </motion.div>

            {/* Orbital rings + MG Monogram + Impact ring */}
            <div className="relative flex items-center justify-center w-48 h-48 sm:w-56 sm:h-56">
              <svg
                viewBox="0 0 220 220"
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="splash-editorial-grad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#15803D" />
                    <stop offset="100%" stopColor="#4ADE80" />
                  </linearGradient>
                </defs>
                <motion.circle
                  cx="110"
                  cy="110"
                  r="98"
                  fill="none"
                  stroke="url(#splash-editorial-grad)"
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
                  stroke="url(#splash-editorial-grad)"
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
                className="pointer-events-none absolute w-24 h-24 rounded-full border border-emerald-600/70 dark:border-emerald-400/70"
                aria-hidden="true"
              />

              {/* Phase 2 (0.7s): 3D KubeOrb Liquid Chrome Centerpiece */}
              <motion.div
                initial={{ scale: 0.72, opacity: 0, filter: "blur(8px)" }}
                animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                transition={{
                  delay: 0.7,
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-10 flex items-center justify-center rounded-full"
              >
                <KubeOrb
                  size={108}
                  mode={splashOrbMode}
                  ariaLabel="KubeOrb launch centerpiece"
                />
              </motion.div>
            </div>

            {/* Audio-synced reactive waveform pill */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-2 mb-6 inline-flex items-center gap-2 rounded-full border border-border/80 liquid-glass-pill px-3 py-1.5"
            >
              {mutedDuringPlay ? (
                <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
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
                      mutedDuringPlay
                        ? "bg-muted-foreground/50"
                        : "bg-emerald-600 dark:bg-emerald-400"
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
                className="h-full w-full origin-left bg-gradient-to-r from-foreground via-emerald-600 to-emerald-500"
              />
            </div>
          </div>

          <span className="sr-only" aria-live="polite">
            Loading portfolio for {PROFILE.name}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
