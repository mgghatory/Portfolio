"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, CheckCircle2, Disc3, Lock, MapPin, Unlock } from "lucide-react"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react"
import { useUiSound } from "@/components/SoundProvider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { DEVOPS_STAGES, EXPERIENCES } from "@/data/portfolio"

type DialMode = "career" | "lifecycle"

function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180
  return diff
}

export function RotaryDevOpsDial() {
  const { playDialDetent, playGlassTap } = useUiSound()
  const prefersReducedMotion = Boolean(useReducedMotion())
  const sectionRef = useRef<HTMLElement | null>(null)
  const manualLockUntilRef = useRef(0)

  const [mode, setMode] = useState<DialMode>("career")
  const [activeIdx, setActiveIdx] = useState(0)
  const [needleAngle, setNeedleAngle] = useState(0)
  const [scrollSync, setScrollSync] = useState(true)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)")
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  const scrollSyncActive = scrollSync && isDesktop && !prefersReducedMotion

  const items = useMemo(
    () =>
      mode === "career"
        ? EXPERIENCES.map((exp, idx) => ({
            id: `${exp.company}-${idx}`,
            shortLabel: exp.company.split(" ")[0],
            heading: exp.company,
            subheading: exp.position,
            metaLeft: exp.period,
            metaRight: exp.location,
            phaseLabel: idx === 0 ? "Current Role" : "Engineering Role",
            bullets: exp.description,
            chips: [] as string[],
          }))
        : DEVOPS_STAGES.map((stage) => ({
            id: stage.id,
            shortLabel: stage.label,
            heading: stage.label,
            subheading:
              stage.phase === "dev" ? "Continuous Integration" : "Continuous Operations",
            metaLeft: stage.phase.toUpperCase(),
            metaRight: `${stage.tools.length} core tools`,
            phaseLabel: stage.phase === "dev" ? "Dev Stage" : "Ops Stage",
            bullets: [stage.description],
            chips: stage.tools,
          })),
    [mode],
  )

  const safeIdx = Math.min(activeIdx, items.length - 1)
  const activeItem = items[safeIdx] ?? items[0]
  const count = items.length

  const dragStartRef = useRef<{ x: number; idx: number } | null>(null)

  const selectIndex = (nextIdx: number, playAudio = true, isManual = true) => {
    if (isManual) {
      manualLockUntilRef.current = performance.now() + 900
    }
    const wrapped = ((nextIdx % count) + count) % count
    const stepDeg = 360 / count
    const targetDeg = wrapped * stepDeg
    setNeedleAngle((prev) => prev + shortestAngleDelta(prev, targetDeg))
    if (wrapped !== safeIdx && playAudio) {
      playDialDetent()
    }
    setActiveIdx(wrapped)
  }

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!scrollSyncActive) return
    if (performance.now() < manualLockUntilRef.current) return
    const clamped = Math.max(0, Math.min(0.9999, latest))
    const targetIdx = Math.min(count - 1, Math.floor(clamped * count))
    if (targetIdx !== safeIdx) {
      selectIndex(targetIdx, false, false)
    }
  })

  const handleModeSwitch = (nextMode: DialMode) => {
    if (nextMode === mode) return
    manualLockUntilRef.current = performance.now() + 900
    playGlassTap()
    setMode(nextMode)
    setActiveIdx(0)
    setNeedleAngle(0)
  }

  const handleDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return
    dragStartRef.current = { x: e.clientX, idx: safeIdx }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Ignore if pointer capture is unavailable
    }
  }

  const handleDialPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return
    const dx = e.clientX - dragStartRef.current.x
    const stepPx = mode === "career" ? 54 : 36
    const offsetSteps = Math.round(dx / stepPx)
    if (offsetSteps !== 0) {
      const next = dragStartRef.current.idx + offsetSteps
      if (((next % count) + count) % count !== safeIdx) {
        selectIndex(next, true)
      }
    }
  }

  const handleDialPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = null
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignore release errors
    }
  }

  const tickMarks = useMemo(() => Array.from({ length: 24 }, (_, i) => i * 15), [])

  return (
    <section
      ref={sectionRef}
      id="dial"
      aria-labelledby="dial-section-heading"
      className={scrollSyncActive ? "relative lg:min-h-[165vh] py-16 lg:py-0" : "py-20"}
    >
      <div
        className={
          scrollSyncActive
            ? "lg:sticky lg:top-16 lg:min-h-[82svh] lg:flex lg:items-center py-6 lg:py-16 px-4 sm:px-6 lg:px-8"
            : "px-4 sm:px-6 lg:px-8"
        }
      >
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 mb-3 rounded-full bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
              <Disc3 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>ROTARY TELEMETRY DIAL</span>
            </div>
            <h2
              id="dial-section-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
            >
              Infrastructure Track &amp; Loop
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={scrollSync}
              onClick={() => {
                playGlassTap()
                setScrollSync((prev) => !prev)
              }}
              className="hidden lg:inline-flex h-8 px-3 rounded-full font-mono text-xs gap-1.5"
            >
              {scrollSync ? (
                <Lock className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <Unlock className="h-3 w-3 text-muted-foreground" />
              )}
              <span>Scroll Sync: {scrollSync ? "On" : "Off"}</span>
            </Button>

            <div
              role="group"
              aria-label="Dial mode"
              className="inline-flex items-center p-1 gap-1 rounded-full liquid-glass-pill border"
            >
              <Button
                type="button"
                variant={mode === "career" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => handleModeSwitch("career")}
              className="h-7 px-3 rounded-full font-mono text-xs"
            >
              Career Roles ({EXPERIENCES.length})
            </Button>
            <Button
                type="button"
                variant={mode === "lifecycle" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => handleModeSwitch("lifecycle")}
                className="h-7 px-3 rounded-full font-mono text-xs"
              >
                DevOps Loop ({DEVOPS_STAGES.length})
              </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[auto_1fr] gap-8 lg:gap-14 items-center">
          {/* Circular Rotary Hardware Dial */}
          <div className="flex flex-col items-center gap-5">
            <div
              role="region"
              aria-label="Interactive rotary dial"
              onPointerDown={handleDialPointerDown}
              onPointerMove={handleDialPointerMove}
              onPointerUp={handleDialPointerEnd}
              onPointerCancel={handleDialPointerEnd}
              className="relative w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-full bg-muted border border-border shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_18px_40px_-22px_rgba(0,0,0,0.22)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_48px_-20px_rgba(0,0,0,0.75)] select-none touch-pan-y cursor-grab active:cursor-grabbing flex items-center justify-center"
            >
              {/* Subtle Radial Hardware Tick Marks */}
              {tickMarks.map((deg) => (
                <span
                  key={deg}
                  aria-hidden="true"
                  style={{
                    transform: `rotate(${deg}deg) translateY(-116px)`,
                  }}
                  className="hidden sm:block absolute w-[1.5px] h-2 bg-foreground/20 rounded-full"
                />
              ))}

              {/* Inner Track Circle */}
              <div
                aria-hidden="true"
                className="absolute w-[176px] h-[176px] sm:w-[216px] sm:h-[216px] rounded-full border border-border/80 bg-background/60 pointer-events-none"
              />

              {/* Rotating Foreground Needle */}
              <motion.div
                aria-hidden="true"
                animate={{ rotate: needleAngle }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 260, damping: 24 }
                }
                className="absolute inset-0 flex items-start justify-center pointer-events-none"
              >
                <div className="mt-7 sm:mt-8 w-[3px] h-[54px] sm:h-[68px] rounded-full bg-foreground shadow-sm" />
              </motion.div>

              {/* Perimeter Interactive Nodes */}
              {items.map((item, idx) => {
                const angleRad = ((idx / count) * 360 - 90) * (Math.PI / 180)
                const radiusPct = 39
                const xPct = 50 + radiusPct * Math.cos(angleRad)
                const yPct = 50 + radiusPct * Math.sin(angleRad)
                const isSelected = idx === safeIdx

                return (
                  <button
                    key={item.id}
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation()
                      selectIndex(idx)
                    }}
                    aria-label={`Select ${item.heading}`}
                    aria-pressed={isSelected}
                    style={{
                      left: `${xPct}%`,
                      top: `${yPct}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                    className={`absolute z-10 h-8 w-8 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer flex items-center justify-center border ${
                      isSelected
                        ? "bg-foreground text-background border-foreground scale-110 shadow-md"
                        : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/40"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </button>
                )
              })}

              {/* Center Liquid-Metal Chrome Hub Knob */}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => selectIndex(safeIdx + 1)}
                aria-label="Advance rotary dial"
                className="relative z-20 w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[3px] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.4)] hover:scale-[1.03] active:scale-[0.97] transition-transform cursor-pointer"
              >
                <span aria-hidden="true" className="liquid-metal-halo rounded-full" />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full overflow-hidden ring-1 ring-black/10 dark:ring-white/20"
                >
                  <span className="liquid-metal-ring" />
                </span>
                <span className="relative z-10 w-full h-full rounded-full liquid-metal-glass flex flex-col items-center justify-center">
                  <span className="font-mono text-base sm:text-lg font-bold tabular-nums text-foreground">
                    {String(safeIdx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    /{String(count).padStart(2, "0")}
                  </span>
                </span>
              </button>
            </div>

            {/* Dial Prev / Next Stepper */}
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous dial item"
                onClick={() => selectIndex(safeIdx - 1)}
                className="h-9 w-9 rounded-full"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="font-mono text-xs text-muted-foreground px-2">
                {activeItem.shortLabel}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next dial item"
                onClick={() => selectIndex(safeIdx + 1)}
                className="h-9 w-9 rounded-full"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Right Side Telemetry Readout */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${mode}-${activeItem.id}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="rounded-[1.5rem] liquid-glass p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className="font-mono text-[11px] rounded-full px-3 py-0.5 border border-border"
                    >
                      {activeItem.phaseLabel}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {activeItem.metaLeft}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    {activeItem.metaRight}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    {activeItem.heading}
                  </h3>
                  <p className="text-sm sm:text-base font-medium text-emerald-700 dark:text-emerald-400 mt-1">
                    {activeItem.subheading}
                  </p>
                </div>

                <ul className="space-y-2.5">
                  {activeItem.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-muted-foreground leading-relaxed"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-1" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {activeItem.chips.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeItem.chips.map((chip) => (
                      <Badge
                        key={chip}
                        variant="secondary"
                        className="rounded-full font-mono text-xs px-3 py-1 bg-muted border-0"
                      >
                        {chip}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-border/70 flex flex-wrap gap-1.5">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      className={`px-3 py-1 rounded-full font-mono text-xs transition-colors cursor-pointer ${
                        idx === safeIdx
                          ? "bg-foreground text-background"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  ))}
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      </div>
    </section>
  )
}
