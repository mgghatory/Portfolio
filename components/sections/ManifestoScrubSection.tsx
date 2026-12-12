"use client"

import { useRef } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"

const STATEMENT =
  "Infrastructure shouldn't be fragile. Every cluster, secret, and rollout should be declarative, auditable, and self-healing from a single Git commit."

const WORDS = STATEMENT.split(" ")

interface ScrubWordProps {
  word: string
  index: number
  total: number
  progress: MotionValue<number>
  reducedMotion: boolean
}

function ScrubWord({ word, index, total, progress, reducedMotion }: ScrubWordProps) {
  const start = 0.12 + (index / total) * 0.56
  const end = Math.min(start + 0.12, 0.84)
  const opacity = useTransform(progress, [start, end], [0.16, 1])

  if (reducedMotion) {
    return <span className="inline-block mr-[0.26em] text-foreground">{word}</span>
  }

  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em] text-foreground">
      {word}
    </motion.span>
  )
}

export function ManifestoScrubSection() {
  const containerRef = useRef<HTMLElement | null>(null)
  const prefersReducedMotion = Boolean(useReducedMotion())
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.35"],
  })

  return (
    <section
      ref={containerRef}
      aria-label="Declarative infrastructure thesis"
      className="relative min-h-[135vh]"
    >
      <div className="sticky top-0 min-h-[82svh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <span>Declarative Thesis</span>
          </div>

          <p className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.2] text-balance">
            {WORDS.map((word, idx) => (
              <ScrubWord
                key={`${word}-${idx}`}
                word={word}
                index={idx}
                total={WORDS.length}
                progress={scrollYProgress}
                reducedMotion={prefersReducedMotion}
              />
            ))}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/blog/argocd"
              className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/85 hover:bg-muted px-4 py-2 text-xs sm:text-sm font-medium text-foreground transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>ArgoCD GitOps &amp; Drift Reconciliation</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/blog/sealed-secret"
              className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/85 hover:bg-muted px-4 py-2 text-xs sm:text-sm font-medium text-foreground transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Bitnami Sealed Secrets Cryptography</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
