"use client"

import dynamic from "next/dynamic"
import { motion } from "motion/react"
import { Download, ChevronRight, Cloud, Container, Server, GitBranch } from "lucide-react"
import MagneticButton from "@/components/MagneticButton"
import { Sparkles } from "@/components/Sparkles"
import { PROFILE } from "@/data/portfolio"
import { scrollToTarget } from "@/components/SmoothScroll"

const HeroClusterScene = dynamic(
  () => import("@/components/three/HeroClusterScene").then((m) => m.HeroClusterScene),
  { ssr: false },
)

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative isolate min-h-[100dvh] flex items-center justify-center overflow-hidden pt-24 sm:pt-28 pb-14"
    >
      <HeroClusterScene />

      {/* Subtle vignette for guaranteed text legibility in both themes */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-b from-background/25 via-background/10 to-background pointer-events-none"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2.5 bg-card/75 backdrop-blur-xl rounded-full px-4 py-1.5 mb-8 border border-border/80 shadow-sm"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-xs sm:text-sm font-mono font-medium text-foreground/90">
            {PROFILE.availability}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="text-[clamp(2.35rem,11vw,5.75rem)] font-black tracking-tighter mb-5 sm:mb-6 leading-[1.03] max-w-full"
        >
          <span className="block text-foreground mb-2 text-balance drop-shadow-sm">
            {PROFILE.headlineTop}
          </span>
          <Sparkles>
            <span className="bg-linear-to-r/oklch from-blue-600 via-cyan-500 to-indigo-600 dark:from-cyan-400 dark:via-blue-400 dark:to-indigo-400 bg-clip-text text-transparent animate-gradient-x bg-[length:200%_auto]">
              {PROFILE.headlineAccent}
            </span>
          </Sparkles>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="text-base sm:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed bg-background/40 dark:bg-background/30 backdrop-blur-sm rounded-2xl px-4 py-2"
        >
          {PROFILE.tagline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="flex flex-col sm:flex-row gap-3.5 sm:gap-6 w-full sm:w-auto px-2 sm:px-0"
        >
          <MagneticButton className="w-full sm:w-auto">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget("#projects")
              }}
              className="group relative flex items-center justify-center w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-full font-bold transition-all text-base sm:text-lg shadow-lg shadow-blue-600/25 hover:shadow-cyan-500/35 active:scale-[0.98]"
            >
              <span className="mr-2">View Projects</span>
              <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:animate-shimmer" />
              </div>
            </a>
          </MagneticButton>

          <MagneticButton className="w-full sm:w-auto">
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 bg-card/80 hover:bg-card text-foreground border border-border rounded-full font-semibold transition-all text-base sm:text-lg backdrop-blur-xl active:scale-[0.98] shadow-sm hover:shadow-md"
            >
              <Download className="mr-2 h-5 w-5 text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors" />
              Download CV
            </a>
          </MagneticButton>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.8 }}
          className="mt-10 sm:mt-14 pt-6 sm:pt-7 border-t border-border/60 flex gap-x-5 gap-y-3 sm:gap-8 items-center justify-center flex-wrap text-muted-foreground"
        >
          <div className="flex items-center gap-2 text-xs font-mono">
            <Cloud className="w-5 h-5 text-cyan-500" />
            <span>AWS · Azure</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <Container className="w-5 h-5 text-blue-500" />
            <span>Docker · K8s</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <Server className="w-5 h-5 text-indigo-500" />
            <span>Terraform · Ansible</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <GitBranch className="w-5 h-5 text-emerald-500" />
            <span>ArgoCD · Actions</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
