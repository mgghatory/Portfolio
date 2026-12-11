"use client"

import React, { useRef, useState } from "react"
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import { toPng } from "html-to-image"
import { toast } from "sonner"
import { Check, Download, Link2, Loader2, RotateCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  BusinessCardBack,
  BusinessCardFront,
} from "@/components/business-card/BusinessCardFaces"

type ExportMode = "front" | "both"

export function InteractiveBusinessCard() {
  const shouldReduceMotion = useReducedMotion()
  const cardRef = useRef<HTMLDivElement>(null)
  const frontCaptureRef = useRef<HTMLDivElement>(null)
  const bothCaptureRef = useRef<HTMLDivElement>(null)

  const [isFlipped, setIsFlipped] = useState(false)
  const [exportMode, setExportMode] = useState<ExportMode>("front")
  const [isExporting, setIsExporting] = useState(false)
  const [exportSaved, setExportSaved] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)

  // Pointer-tracking 3D tilt + specular sheen
  const xPct = useMotionValue(0.5)
  const yPct = useMotionValue(0.5)

  const springX = useSpring(xPct, { stiffness: 200, damping: 22 })
  const springY = useSpring(yPct, { stiffness: 200, damping: 22 })

  const rotateX = useTransform(springY, [0, 1], [10, -10])
  const rotateY = useTransform(springX, [0, 1], [-12, 12])

  const glareX = useTransform(springX, [0, 1], [0, 100])
  const glareY = useTransform(springY, [0, 1], [0, 100])
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(56, 189, 248, 0.18), rgba(255, 255, 255, 0.08) 32%, transparent 65%)`

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType === "touch" || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
    xPct.set(nx)
    yPct.set(ny)
  }

  const handlePointerLeave = () => {
    xPct.set(0.5)
    yPct.set(0.5)
  }

  const handleCopyLink = async () => {
    const shareUrl =
      typeof window !== "undefined" ? `${window.location.origin}/card` : "/card"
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
      exportMode === "front" ? frontCaptureRef.current : bothCaptureRef.current
    if (!target || isExporting) return

    setIsExporting(true)
    setExportSaved(false)

    try {
      if (document.fonts?.ready) {
        await document.fonts.ready
      }

      const dataUrl = await toPng(target, {
        pixelRatio: 3,
        cacheBust: true,
      })

      const link = document.createElement("a")
      link.download =
        exportMode === "front"
          ? "muhammad-gamal-card.png"
          : "muhammad-gamal-card-both.png"
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      setExportSaved(true)
      toast.success("High-DPI PNG card saved")
      window.setTimeout(() => setExportSaved(false), 2200)
    } catch {
      toast.error("Failed to export card PNG")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full min-w-0">
      {/* Interactive 3D Tilt + 180° Flip Card */}
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: 1200 }}
        className="w-full max-w-[500px]"
      >
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : {
                  rotateX,
                  rotateY,
                  transformStyle: "preserve-3d",
                }
          }
          className="relative w-full aspect-[3.5/2]"
        >
          <motion.div
            role="button"
            tabIndex={0}
            aria-label={
              isFlipped
                ? "Digital business card back face. Activate to flip to front."
                : "Digital business card front face. Activate to flip to back."
            }
            aria-pressed={isFlipped}
            onClick={() => setIsFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                setIsFlipped((prev) => !prev)
              }
            }}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 220, damping: 24 }
            }
            style={{ transformStyle: "preserve-3d" }}
            className="relative w-full h-full cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {/* Front Face */}
            <div
              style={{ backfaceVisibility: "hidden" }}
              className="absolute inset-0 rounded-2xl shadow-xl"
            >
              <BusinessCardFront />
              {!shouldReduceMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: glareBackground }}
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                />
              )}
            </div>

            {/* Back Face */}
            <div
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
              className="absolute inset-0 rounded-2xl shadow-xl"
            >
              <BusinessCardBack />
              {!shouldReduceMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: glareBackground }}
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Accessible Controls Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 w-full max-w-[500px]">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="font-mono text-xs gap-1.5"
            >
              <RotateCw className="h-3.5 w-3.5 text-primary" />
              <span>Flip Card</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isFlipped ? "Show front face" : "Show back pass & QR code"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="font-mono text-xs gap-1.5"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Copied</span>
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

        <Tabs
          value={exportMode}
          onValueChange={(v) => setExportMode(v as ExportMode)}
        >
          <TabsList className="h-8 p-0.5">
            <TabsTrigger value="front" className="font-mono text-[11px] px-2 h-7">
              Front
            </TabsTrigger>
            <TabsTrigger value="both" className="font-mono text-[11px] px-2 h-7">
              Front + Back
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              size="sm"
              disabled={isExporting}
              onClick={handleDownloadPng}
              className="font-mono text-xs gap-1.5"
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
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Download 3x high-DPI PNG ({exportMode === "front" ? "Front" : "Front + Back"})
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Un-tilted Off-Screen Capture Targets for Crisp 3x PNG Export */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none select-none"
      >
        <div
          ref={frontCaptureRef}
          className="bg-background text-foreground p-4"
          style={{ width: 592, height: 352 }}
        >
          <div style={{ width: 560, height: 320 }}>
            <BusinessCardFront compact />
          </div>
        </div>

        <div
          ref={bothCaptureRef}
          className="bg-background text-foreground p-4 flex items-center gap-6"
          style={{ width: 1176, height: 352 }}
        >
          <div style={{ width: 560, height: 320 }}>
            <BusinessCardFront compact />
          </div>
          <div style={{ width: 560, height: 320 }}>
            <BusinessCardBack compact />
          </div>
        </div>
      </div>
    </div>
  )
}
