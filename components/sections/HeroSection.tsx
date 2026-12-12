"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"
import { Check, Copy, Terminal } from "lucide-react"
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button"
import { AiTerminal, type AiTerminalTab } from "@/components/ai-elements/terminal"
import { useUiSound } from "@/components/SoundProvider"
import type { KubeOrbMode } from "@/components/three/KubeOrb"
import {
  CERTIFICATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio"
import { scrollToTarget } from "@/components/SmoothScroll"

const KubeOrb = dynamic(
  () => import("@/components/three/KubeOrb").then((m) => m.KubeOrb),
  { ssr: false },
)

const TOTAL_TOOLS = Object.values(SKILL_CATEGORIES).flat().length

const HERO_STATS = [
  { label: "Systems shipped", value: String(PROJECTS.length).padStart(2, "0") },
  { label: "Production tools", value: String(TOTAL_TOOLS) },
  { label: "Cloud certifications", value: String(CERTIFICATIONS.length).padStart(2, "0") },
  { label: "Engineering roles", value: String(EXPERIENCES.length).padStart(2, "0") },
]

const ORB_MODES: KubeOrbMode[] = ["chrome", "gitops", "iac", "pager"]

const ORB_QUIPS = [
  `Currently reconciling clusters in ${PROFILE.cloudRegion}. Zero alerts firing today.`,
  `ArgoCD GitOps active across AWS & Azure. Click to cycle KubeOrb mode.`,
  `Terraform + Ansible baseline locked cleanly. ${CERTIFICATIONS.length} verified certs.`,
  `No Friday incidents firing. Press \` anytime for the full interactive shell.`,
]

const SITE_URL = PROFILE.siteUrl.replace(/\/$/, "")
const HERO_CURL_CMD = `curl ${SITE_URL}/api/cli`

const HERO_TERMINAL_TABS: AiTerminalTab[] = [
  {
    id: "start",
    label: "start",
    output: [
      "$ npx start @muhammadgamal",
      `› Initializing DevOps profile (${PROFILE.cloudRegion})...`,
      "✔ infra     AWS · Azure · Kubernetes · Terraform · Ansible",
      `✔ shipped   ${PROJECTS.length} documented cloud & CI/CD systems`,
      `✔ stack     ${TOTAL_TOOLS} production tools · ${CERTIFICATIONS.length} verified certs`,
      `✔ status    ${PROFILE.availability}`,
      "Ready — click Run ⏎ to replay or switch tabs ↑",
    ].join("\n"),
  },
  {
    id: "kubectl",
    label: "kubectl",
    output: [
      "$ kubectl get pods -A --field-selector=status.phase=Running",
      "NAMESPACE      NAME          READY   STATUS    TOOL",
      ...Object.values(SKILL_CATEGORIES)
        .flat()
        .slice(0, 6)
        .map(
          (s) =>
            `${s.namespace.padEnd(14)} ${s.podId.padEnd(13)} 1/1     Running   ${s.name}`,
        ),
    ].join("\n"),
  },
  {
    id: "whoami",
    label: "whoami",
    output: [
      "$ whoami --verbose",
      `engineer : ${PROFILE.name}`,
      `role     : ${PROFILE.role}`,
      `region   : ${PROFILE.cloudRegion} (${PROFILE.location})`,
      `email    : ${PROFILE.email}`,
      `github   : ${PROFILE.github}`,
    ].join("\n"),
  },
  {
    id: "curl",
    label: "curl",
    output: [
      `$ ${HERO_CURL_CMD}`,
      `# ${PROFILE.name} — ${PROFILE.role}`,
      `region   : ${PROFILE.cloudRegion} (${PROFILE.location})`,
      `cli card : ${SITE_URL}/api/cli`,
      `llms.txt : ${SITE_URL}/llms.txt`,
      `github   : ${PROFILE.github}`,
      `stack    : AWS · Azure · Kubernetes · Terraform · ArgoCD`,
    ].join("\n"),
  },
]

export function HeroSection() {
  const { playGlassTap } = useUiSound()
  const [quipIndex, setQuipIndex] = useState(0)
  const [copiedCurl, setCopiedCurl] = useState(false)

  const cycleOrbQuip = () => {
    playGlassTap()
    setQuipIndex((prev) => (prev + 1) % ORB_QUIPS.length)
  }

  const handleCopyCurl = async () => {
    playGlassTap()
    try {
      await navigator.clipboard.writeText(HERO_CURL_CMD)
      setCopiedCurl(true)
      window.setTimeout(() => setCopiedCurl(false), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <section
      id="hero"
      className="relative isolate min-h-[92dvh] flex flex-col justify-between pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Top Row: Portrait + Editorial Intro (Left) & Interactive Chrome Orb Guide (Right) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10"
      >
        <div className="flex items-start gap-4 max-w-lg">
          <div className="group relative h-[54px] w-[54px] rounded-full p-[2.5px] shrink-0 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.3)]">
            <span aria-hidden="true" className="liquid-metal-halo rounded-full opacity-40" />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full overflow-hidden ring-1 ring-black/10 dark:ring-white/20"
            >
              <span className="liquid-metal-ring" />
            </span>
            <div className="relative z-10 h-full w-full rounded-full overflow-hidden bg-[#7A0000]">
              <Image
                src="/profile.jpg"
                alt={PROFILE.name}
                fill
                sizes="54px"
                className="object-cover object-top"
                priority
              />
            </div>
          </div>
          <div>
            <h1 className="font-sans text-[15px] sm:text-base font-normal leading-relaxed text-foreground max-w-[34ch]">
              <span className="font-semibold">Hello, I&apos;m {PROFILE.name.split(" ")[0]}.</span>{" "}
              <span className="text-muted-foreground">
                I architect and automate cloud infrastructure.
              </span>
            </h1>
            <div className="mt-1.5 inline-flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span>{PROFILE.availability}</span>
              <span>·</span>
              <span>{PROFILE.cloudRegion}</span>
            </div>
          </div>
        </div>

        {/* Interactive DevOps 3D Liquid-Chrome Guide Orb (KubeOrb) */}
        <div className="flex items-center gap-3.5 md:max-w-sm">
          <KubeOrb
            size={52}
            mode={ORB_MODES[quipIndex]}
            onClick={cycleOrbQuip}
            ariaLabel={`KubeOrb 3D guide (${ORB_MODES[quipIndex]} mode) — click to cycle status notes`}
          />

          <button
            type="button"
            onClick={cycleOrbQuip}
            className="text-left rounded-2xl border border-black/[0.06] dark:border-white/[0.09] liquid-glass-pill px-4 py-2.5 text-xs sm:text-[13px] text-foreground/90 leading-snug hover:border-foreground/20 transition-colors cursor-pointer"
          >
            {ORB_QUIPS[quipIndex]}
          </button>
        </div>
      </motion.div>

      {/* Center Stage: Interactive macOS Liquid Glass zsh Terminal */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="w-full mb-12 space-y-2.5"
      >
        <AiTerminal
          title="muhammad@gamal ~ zsh"
          statusLabel="zsh"
          tabs={HERO_TERMINAL_TABS}
          interactiveRun
        />

        <div className="px-4 py-2 rounded-2xl sm:rounded-full border liquid-glass-pill flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
          <span className="flex items-center gap-1.5 min-w-0">
            <Terminal className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="truncate">Press ` anywhere for full interactive DevOps shell</span>
          </span>
          <div className="flex items-center gap-3 shrink-0 ml-auto">
            <button
              type="button"
              onClick={handleCopyCurl}
              aria-label="Copy curl CLI resume command"
              className="inline-flex items-center gap-1.5 rounded-full bg-muted/80 hover:bg-muted px-2.5 py-1 text-[11px] text-foreground transition-colors cursor-pointer"
            >
              {copiedCurl ? (
                <>
                  <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-muted-foreground" />
                  <span>Copy $ curl</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("devops:open-terminal"))}
              className="text-foreground font-medium hover:underline cursor-pointer"
            >
              Launch Shell →
            </button>
          </div>
        </div>
      </motion.div>

      {/* Bottom Row: Editorial Bio + Liquid-Metal CTA (Left) & 4-Row Hairline Stats (Right) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.16 }}
        className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-end"
      >
        <div className="space-y-6">
          <div className="space-y-2.5 max-w-xl text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
            <p className="text-foreground">{PROFILE.tagline}</p>
            <p>
              Hands-on DevOps &amp; SRE delivery across Kubernetes clusters, ArgoCD GitOps workflows, Terraform infrastructure-as-code, and observability pipelines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <LiquidMetalButton size="lg" asChild>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget("#contact")
                }}
              >
                Contact
              </a>
            </LiquidMetalButton>

            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget("#projects")
              }}
              className="text-sm font-medium text-foreground hover:text-muted-foreground transition-colors"
            >
              See the work →
            </a>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("devops:open-card"))}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              Business card →
            </button>

            <Link
              href="/blog"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Blog →
            </Link>
          </div>
        </div>

        {/* adamperlis.com 4-Row Hairline Stat Table */}
        <div className="w-full">
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between py-2.5 border-b border-border last:border-b-0 text-[13px]"
            >
              <span className="text-muted-foreground">{stat.label}</span>
              <span className="font-mono font-medium tabular-nums text-foreground">
                {stat.value}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
