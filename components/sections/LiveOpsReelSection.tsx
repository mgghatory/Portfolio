"use client"

import { useEffect, useState } from "react"
import { Activity, CheckCircle2, GitCommit, Pause, Play, ShieldCheck, Terminal } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useUiSound } from "@/components/SoundProvider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface ReelScene {
  id: string
  step: string
  title: string
  commentary: string
  command: string
  logs: Array<{ text: string; tone?: "ok" | "accent" | "muted" }>
  metrics: Array<{ label: string; value: string }>
}

const REEL_SCENES: ReelScene[] = [
  {
    id: "ci-security",
    step: "01",
    title: "CI & Container Security",
    commentary: "Zero manual builds. Every commit runs tests, Trivy scans, and immutable OCI tagging.",
    command: "$ git push origin main -> .github/workflows/pipeline.yml",
    logs: [
      { text: "› Running lint, unit tests & Docker BuildKit multi-stage build", tone: "muted" },
      { text: "✔ trivy image ghcr.io/mujemi26/platform:v3.4.0 -> 0 CRITICAL", tone: "ok" },
      { text: "✔ Cosign provenance verified & pushed to container registry", tone: "accent" },
    ],
    metrics: [
      { label: "Pipeline", value: "Passing" },
      { label: "Critical CVEs", value: "00" },
      { label: "Artifact", value: "Signed OCI" },
    ],
  },
  {
    id: "terraform-iac",
    step: "02",
    title: "Terraform Cloud Provision",
    commentary: "Infrastructure changes go through remote state locking and plan diffs before applying.",
    command: "$ terraform plan -out=tfplan && terraform apply tfplan",
    logs: [
      { text: "› Validating AWS VPC, security groups, IAM roles & EKS node groups", tone: "muted" },
      { text: "✔ State lock acquired (S3 + DynamoDB) — zero unmanaged drift", tone: "ok" },
      { text: "✔ Apply complete: modules aligned with declarative baseline", tone: "accent" },
    ],
    metrics: [
      { label: "Provisioner", value: "Terraform" },
      { label: "Hardening", value: "Ansible" },
      { label: "Drift", value: "Zero" },
    ],
  },
  {
    id: "argocd-observability",
    step: "03",
    title: "ArgoCD GitOps & Telemetry",
    commentary: "ArgoCD reconciles Kubernetes continuously while Prometheus tracks cluster health.",
    command: "$ argocd app sync prod-cluster && kubectl get pods -n production",
    logs: [
      { text: "› Sync Status: Synced (HEAD) · Self-heal & auto-prune enabled", tone: "muted" },
      { text: "✔ Health Status: Healthy · Zero-downtime rollout complete", tone: "ok" },
      { text: "✔ Prometheus targets green · Alertmanager firing alerts: 0", tone: "accent" },
    ],
    metrics: [
      { label: "GitOps", value: "Synced" },
      { label: "Reconcile", value: "Auto-Heal" },
      { label: "Alerts", value: "0 Firing" },
    ],
  },
]

export function LiveOpsReelSection() {
  const { playGlassTap } = useUiSound()
  const prefersReducedMotion = useReducedMotion()
  const [sceneIdx, setSceneIdx] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!playing || prefersReducedMotion) return
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % REEL_SCENES.length)
    }, 4600)
    return () => window.clearInterval(timer)
  }, [playing, prefersReducedMotion])

  const scene = REEL_SCENES[sceneIdx] ?? REEL_SCENES[0]

  const selectScene = (idx: number) => {
    playGlassTap()
    setSceneIdx(idx)
  }

  return (
    <section
      id="ops-reel"
      aria-labelledby="ops-reel-heading"
      className="py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 mb-3 rounded-full bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
              <Activity className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>LIVE DELIVERY REEL</span>
            </div>
            <h2
              id="ops-reel-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
            >
              Commit to Production in Motion
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                playGlassTap()
                setPlaying((p) => !p)
              }}
              className="h-8 rounded-full font-mono text-xs gap-1.5"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause Reel" : "Play Reel"}</span>
            </Button>
          </div>
        </div>

        {/* Full-Width Showcase Container + Sticky Floating Commentary Pill */}
        <div className="relative rounded-[1.5rem] border border-border bg-[#111214] text-[#F5F5F2] shadow-2xl overflow-hidden">
          {/* Top Pipeline Bar */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#17181B] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-mono text-xs text-white/75">
              <Terminal className="h-3.5 w-3.5 text-[#4ADE80]" />
              <span>pipeline-reel ~ eg-central-1</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {REEL_SCENES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectScene(idx)}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] transition-colors cursor-pointer ${
                    idx === sceneIdx
                      ? "bg-[#4ADE80] text-[#0E0F12] font-semibold"
                      : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.step} {item.title}
                </button>
              ))}
            </div>
          </div>

          {/* Animated Stage Body */}
          <div className="p-5 sm:p-8 lg:p-10 min-h-[290px] flex flex-col justify-between gap-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid lg:grid-cols-[1.3fr_0.7fr] gap-8 items-center"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#4ADE80]">
                    <GitCommit className="h-4 w-4" />
                    <span>{scene.command}</span>
                  </div>

                  <div className="rounded-2xl bg-black/45 border border-white/10 p-4 sm:p-5 font-mono text-xs sm:text-[13px] space-y-2.5">
                    {scene.logs.map((line) => (
                      <div
                        key={line.text}
                        className={
                          line.tone === "ok"
                            ? "text-[#4ADE80] font-medium"
                            : line.tone === "accent"
                              ? "text-[#93C5FD]"
                              : "text-white/70"
                        }
                      >
                        {line.text}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Mini Metrics & Inline Sparkline */}
                <div className="space-y-4 rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
                      Reconciliation Signal
                    </span>
                    <Badge
                      variant="outline"
                      className="font-mono text-[10px] border-[#4ADE80]/40 text-[#4ADE80] bg-[#4ADE80]/10 gap-1"
                    >
                      <ShieldCheck className="h-3 w-3" />
                      <span>Healthy</span>
                    </Badge>
                  </div>

                  {/* Crisp Inline Vector Telemetry Curve */}
                  <svg
                    viewBox="0 0 240 52"
                    className="w-full h-12 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 2 38 Q 34 36, 56 26 T 112 22 T 168 18 T 238 14"
                      fill="none"
                      stroke="#4ADE80"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 2 38 Q 34 36, 56 26 T 112 22 T 168 18 T 238 14 L 238 50 L 2 50 Z"
                      fill="rgba(74, 222, 128, 0.12)"
                    />
                    <circle cx="238" cy="14" r="3.5" fill="#4ADE80" />
                  </svg>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/10">
                    {scene.metrics.map((metric) => (
                      <div key={metric.label}>
                        <div className="font-mono text-[10px] text-white/55">{metric.label}</div>
                        <div className="font-mono text-xs font-semibold text-white mt-0.5">
                          {metric.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Floating Frosted Commentary Pill (.film-chat aesthetic) */}
            <div className="flex justify-center sm:justify-start">
              <div className="inline-flex items-center gap-3 rounded-full bg-white/95 text-[#161615] px-4 py-2.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.65)] max-w-2xl">
                <span className="h-6 w-6 rounded-full bg-[#161615] text-[#4ADE80] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <p className="text-xs sm:text-[13px] font-medium leading-snug">
                  {scene.commentary}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
