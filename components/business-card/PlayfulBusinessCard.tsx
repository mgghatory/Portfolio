"use client"

import React, { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import { toPng } from "html-to-image"
import { toast } from "sonner"
import { Check, ContactRound, Download, Link2, Loader2, RotateCw, RefreshCw, Wallet } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  CompanionQrBadge,
  PlayfulCardBack,
  PlayfulCardFront,
} from "@/components/business-card/PlayfulCardFaces"
import { EXPERIENCES, PROFILE } from "@/data/portfolio"

function formatHostPath(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

export function PlayfulBusinessCard() {
  const shouldReduceMotion = useReducedMotion()
  const outerRef = useRef<HTMLDivElement>(null)
  const frontCaptureRef = useRef<HTMLDivElement>(null)
  const backCaptureRef = useRef<HTMLDivElement>(null)

  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startRotation: 0,
  })

  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [targetDeg, setTargetDeg] = useState(0)
  const [showingBack, setShowingBack] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportSaved, setExportSaved] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [walletBusy, setWalletBusy] = useState<"apple" | "google" | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const cardTheme: "light" | "dark" =
    mounted && resolvedTheme === "light" ? "light" : "dark"

  // Continuous 3D Y-rotation for drag + flip + 360° spin
  const rotationY = useMotionValue(0)
  const springRotationY = useSpring(rotationY, {
    stiffness: 170,
    damping: 19,
    mass: 0.85,
  })

  useMotionValueEvent(springRotationY, "change", (latest) => {
    const norm = ((latest % 360) + 360) % 360
    setShowingBack(norm > 90 && norm < 270)
  })

  // Pointer-tracking bouncy spring tilt + specular gloss
  const xPct = useMotionValue(0.5)
  const yPct = useMotionValue(0.5)
  const springX = useSpring(xPct, { stiffness: 240, damping: 18 })
  const springY = useSpring(yPct, { stiffness: 240, damping: 18 })

  const tiltX = useTransform(springY, [0, 1], [11, -11])
  const tiltY = useTransform(springX, [0, 1], [-14, 14])

  const glareX = useTransform(springX, [0, 1], [0, 100])
  const glareY = useTransform(springY, [0, 1], [0, 100])
  const darkGlareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(199, 235, 209, 0.25), rgba(255, 255, 255, 0.14) 32%, transparent 64%)`
  const lightGlareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.55), rgba(199, 235, 209, 0.22) 32%, transparent 64%)`
  const glareBackground =
    cardTheme === "light" ? lightGlareBackground : darkGlareBackground

  const activeSide: "front" | "back" =
    Math.abs(Math.round(targetDeg / 180)) % 2 === 1 ? "back" : "front"

  const isBackFacing = shouldReduceMotion ? activeSide === "back" : showingBack

  const rotateTo = (nextDeg: number) => {
    setTargetDeg(nextDeg)
    rotationY.set(nextDeg)
  }

  const handleFlip = () => {
    rotateTo(targetDeg + 180)
  }

  const handleFullSpin = () => {
    rotateTo(targetDeg + 360)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startRotation: rotationY.get(),
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.active) {
      const dx = e.clientX - dragStateRef.current.startX
      if (Math.abs(dx) > 6) {
        dragStateRef.current.moved = true
      }
      if (dragStateRef.current.moved && !shouldReduceMotion) {
        rotationY.set(dragStateRef.current.startRotation + dx * 0.65)
      }
    }

    if (shouldReduceMotion || e.pointerType === "touch" || !outerRef.current) return
    const rect = outerRef.current.getBoundingClientRect()
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
    xPct.set(nx)
    yPct.set(ny)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }

    const wasDrag = dragStateRef.current.moved
    dragStateRef.current.active = false
    dragStateRef.current.moved = false

    if (wasDrag) {
      const snapped = Math.round(rotationY.get() / 180) * 180
      rotateTo(snapped)
    } else {
      handleFlip()
    }
  }

  const handlePointerLeave = () => {
    xPct.set(0.5)
    yPct.set(0.5)
  }

  const handleCopyLink = async () => {
    const shareUrl =
      typeof window !== "undefined" ? `${window.location.origin}/card` : PROFILE.siteUrl
    try {
      await navigator.clipboard.writeText(shareUrl)
      setLinkCopied(true)
      toast.success("Card link copied to clipboard")
      window.setTimeout(() => setLinkCopied(false), 1800)
    } catch {
      toast.error("Unable to copy card link")
    }
  }

  const handleDownloadPng = async () => {
    const target =
      activeSide === "front" ? frontCaptureRef.current : backCaptureRef.current
    if (!target || isExporting) return

    setIsExporting(true)
    setExportSaved(false)

    try {
      if (document.fonts?.ready) {
        await document.fonts.ready
      }

      const dataUrl = await toPng(target, {
        pixelRatio: 3,
      })

      const link = document.createElement("a")
      link.download =
        activeSide === "front"
          ? "muhammad-gamal-card-front.png"
          : "muhammad-gamal-card-back.png"
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      setExportSaved(true)
      toast.success(
        `Saved ${activeSide === "front" ? "front" : "back"} PNG (${PROFILE.name})`,
      )
      window.setTimeout(() => setExportSaved(false), 2200)
    } catch {
      toast.error("Failed to export card PNG")
    } finally {
      setIsExporting(false)
    }
  }

  const handleDownloadVcf = () => {
    const org = EXPERIENCES[0]?.company ?? ""
    const title = EXPERIENCES[0]?.position ?? PROFILE.role
    const vcf = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${PROFILE.name}`,
      org ? `ORG:${org}` : "",
      `TITLE:${title}`,
      `EMAIL;TYPE=INTERNET:${PROFILE.email}`,
      `URL:${PROFILE.siteUrl}`,
      `ADR;TYPE=WORK:;;${PROFILE.location};;;;`,
      `X-SOCIALPROFILE;type=github:${PROFILE.github}`,
      `X-SOCIALPROFILE;type=linkedin:${PROFILE.linkedin}`,
      `NOTE:${PROFILE.tagline}`,
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\r\n")

    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "muhammad-gamal.vcf"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`Downloaded vCard (${PROFILE.name})`)
  }

  const handleWalletPass = async (provider: "apple" | "google") => {
    if (walletBusy) return
    setWalletBusy(provider)
    try {
      const res = await fetch(`/api/wallet/${provider}`)
      const contentType = res.headers.get("content-type") ?? ""

      if (res.ok && contentType.includes("application/vnd.apple.pkpass")) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = "muhammad-gamal.pkpass"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
        toast.success("Apple Wallet pass downloaded")
        return
      }

      const data = (await res.json().catch(() => null)) as
        | { saveUrl?: string; error?: string; fallback?: string }
        | null

      if (res.ok && data?.saveUrl) {
        window.open(data.saveUrl, "_blank", "noopener,noreferrer")
        return
      }

      toast.info(
        data?.error ??
          `${provider === "apple" ? "Apple" : "Google"} Wallet signing is not configured yet. Use Download vCard (.vcf) instead.`,
        {
          description: data?.fallback,
        },
      )
    } catch {
      toast.error(`Unable to reach ${provider === "apple" ? "Apple" : "Google"} Wallet endpoint`)
    } finally {
      setWalletBusy(null)
    }
  }

  return (
    <div className="flex flex-col items-center gap-5 w-full min-w-0">
      {/* 3D Interactive Mint & Forest-Green Card */}
      <div
        ref={outerRef}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: 1300 }}
        className="w-full max-w-[480px]"
      >
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: "preserve-3d",
                }
          }
          className="relative w-full aspect-[1.6/1]"
        >
          <motion.div
            role="button"
            tabIndex={0}
            aria-label={`Playful 3D digital business card (${activeSide} side). Drag to spin or activate to flip.`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                handleFlip()
              }
            }}
            style={{
              rotateY: shouldReduceMotion ? targetDeg : springRotationY,
              transformStyle: "preserve-3d",
              touchAction: "pan-y",
            }}
            className="relative w-full h-full cursor-grab active:cursor-grabbing rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {/* Front Face */}
            <div
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(0deg) translateZ(1px)",
                opacity: isBackFacing ? 0 : 1,
                visibility: isBackFacing ? "hidden" : "visible",
                pointerEvents: isBackFacing ? "none" : "auto",
              }}
              className="absolute inset-0 rounded-3xl shadow-xl"
            >
              <PlayfulCardFront themeMode={cardTheme} />
              {!shouldReduceMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: glareBackground }}
                  className="absolute inset-0 rounded-3xl pointer-events-none"
                />
              )}
            </div>

            {/* Back Face (Jimmy Signature) */}
            <div
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg) translateZ(1px)",
                opacity: isBackFacing ? 1 : 0,
                visibility: isBackFacing ? "visible" : "hidden",
                pointerEvents: isBackFacing ? "auto" : "none",
              }}
              className="absolute inset-0 rounded-3xl shadow-xl"
            >
              <PlayfulCardBack themeMode={cardTheme} />
              {!shouldReduceMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: glareBackground }}
                  className="absolute inset-0 rounded-3xl pointer-events-none"
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Companion QR Code + Action Pill Controls */}
      <div className="w-full max-w-[480px] space-y-3">
        <div className="rounded-2xl border liquid-glass-pill p-3 flex items-center gap-3.5">
          <CompanionQrBadge />

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Scan to verify pass
              </span>
              <Badge variant="outline" className="font-mono text-[10px] capitalize shrink-0">
                Side: {activeSide}
              </Badge>
            </div>
            <p className="text-[11px] font-mono text-muted-foreground truncate">
              {formatHostPath(PROFILE.siteUrl)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Drag horizontally to spin or click card to flip
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <LiquidMetalButton
                type="button"
                size="md"
                disabled={isExporting}
                onClick={handleDownloadPng}
                className="font-mono text-xs px-4 gap-1.5"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : exportSaved ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PNG</span>
                  </>
                )}
              </LiquidMetalButton>
            </TooltipTrigger>
            <TooltipContent>
              Save crisp 3x PNG ({activeSide} side)
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleFlip}
                className="rounded-full font-mono text-xs px-3.5 gap-1.5"
              >
                <RotateCw className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Flip</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Flip to {activeSide === "front" ? "Jimmy forest-green back" : "mint front"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleFullSpin}
                className="rounded-full font-mono text-xs px-3.5 gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>360° Spin</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Play full 360° showcase spin</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadVcf}
                className="rounded-full font-mono text-xs px-3.5 gap-1.5 liquid-glass-pill"
              >
                <ContactRound className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>vCard</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Download .vcf contact card</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className="rounded-full font-mono text-xs px-3.5 gap-1.5 liquid-glass-pill"
              >
                {linkCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy shareable /card URL</TooltipContent>
          </Tooltip>
        </div>

        {/* Apple & Google Wallet Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={walletBusy === "apple"}
                onClick={() => handleWalletPass("apple")}
                className="h-8 rounded-full border border-border/70 liquid-glass-pill font-mono text-[11px] px-3 gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <Wallet className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
                <span>{walletBusy === "apple" ? "Preparing..." : "Apple Wallet"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Add to Apple Wallet (.pkpass)</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={walletBusy === "google"}
                onClick={() => handleWalletPass("google")}
                className="h-8 rounded-full border border-border/70 liquid-glass-pill font-mono text-[11px] px-3 gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <Wallet className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
                <span>{walletBusy === "google" ? "Preparing..." : "Google Wallet"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Save to Google Wallet</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Hidden Flat Un-Tilted Targets for Crisp 3x PNG Export (1.6:1 aspect = 576x360) */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none select-none"
      >
        <div ref={frontCaptureRef} style={{ width: 576, height: 360 }}>
          <PlayfulCardFront exportMode themeMode={cardTheme} />
        </div>
        <div ref={backCaptureRef} style={{ width: 576, height: 360 }}>
          <PlayfulCardBack exportMode themeMode={cardTheme} />
        </div>
      </div>
    </div>
  )
}
