"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button"
import { useUiSound } from "@/components/SoundProvider"
import type { KubeOrbMode } from "@/components/three/KubeOrb"
import { PROFILE } from "@/data/portfolio"

const KubeOrb = dynamic(
  () => import("@/components/three/KubeOrb").then((m) => m.KubeOrb),
  { ssr: false },
)

const CLOSING_NOTES: Array<{ mode: KubeOrbMode; line: string }> = [
  { mode: "chrome", line: "All pods healthy. Ready to ship?" },
  { mode: "gitops", line: "ArgoCD synced HEAD -> prod in 1.4s." },
  { mode: "iac", line: "Terraform drift check: 0 unexpected changes." },
]

export function ClosingCtaSection() {
  const { playGlassTap } = useUiSound()
  const [noteIdx, setNoteIdx] = useState(0)

  const current = CLOSING_NOTES[noteIdx] ?? CLOSING_NOTES[0]
  const cycleNote = () => {
    playGlassTap()
    setNoteIdx((prev) => (prev + 1) % CLOSING_NOTES.length)
  }

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-border">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-4 max-w-lg">
          <div className="inline-flex items-center gap-3">
            <KubeOrb
              size={48}
              mode={current.mode}
              onClick={cycleNote}
              ariaLabel="KubeOrb closing companion — click to cycle cluster note"
            />
            <button
              type="button"
              onClick={cycleNote}
              className="rounded-full border border-black/[0.06] dark:border-white/[0.09] liquid-glass-pill px-3.5 py-1.5 font-mono text-xs text-foreground/90 hover:border-foreground/20 transition-colors cursor-pointer"
            >
              {current.line}
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Let&apos;s build your infrastructure.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Consulting, cloud architecture, Kubernetes migrations, or full CI/CD delivery.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <LiquidMetalButton size="lg" asChild>
            <a href={`mailto:${PROFILE.email}`}>Contact</a>
          </LiquidMetalButton>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>Read notes</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}
