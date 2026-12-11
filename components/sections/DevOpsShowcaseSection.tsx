"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { GitBranch, BarChart3, Code, Check, Copy, Play, Zap, Activity, ShieldCheck } from "lucide-react"
import { OptimizedSection } from "@/components/OptimizedSection"

type BlueprintKey = "gitops" | "observability" | "iac"

interface BlueprintSpec {
  id: BlueprintKey
  title: string
  tabLabel: string
  icon: React.ComponentType<{ className?: string }>
  accentClass: string
  summary: string
  highlights: string[]
  filename: string
  code: string
  cliCommand: string
  cliOutput: string[]
}

const BLUEPRINTS: BlueprintSpec[] = [
  {
    id: "gitops",
    title: "GitOps with ArgoCD",
    tabLabel: "GitOps / ArgoCD",
    icon: GitBranch,
    accentClass: "text-blue-500 dark:text-cyan-400",
    summary:
      "Declarative, pull-based Kubernetes delivery where Git serves as the single source of truth with automated drift detection and instant rollbacks.",
    highlights: [
      "Zero external cluster credentials inside CI runners",
      "Self-healing sync policies & automated pruning",
      "Real-time workload health & audit trail",
    ],
    filename: "application.yaml",
    code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: production-api
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/mujemi26/CloudDevOpsProject
    targetRevision: HEAD
    path: k8s/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: production
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`,
    cliCommand: "$ argocd app sync production-api",
    cliOutput: [
      "Sync Status: Synced (HEAD -> 8f3c91a)",
      "Health Status: Healthy (6/6 pods ready)",
      "✓ Drift reconciliation completed in 1.4s",
    ],
  },
  {
    id: "observability",
    title: "Monitoring & Observability",
    tabLabel: "Prometheus & Grafana",
    icon: BarChart3,
    accentClass: "text-orange-500 dark:text-amber-400",
    summary:
      "Full-stack Kubernetes telemetry with Prometheus service discovery, custom PromQL SLO dashboards in Grafana, and automated alert routing.",
    highlights: [
      "Automated pod & node scraping via annotations",
      "Latency, saturation, and error-rate SLO boards",
      "Proactive Alertmanager incident escalation",
    ],
    filename: "prometheus.yml",
    code: `global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'kubernetes-pods'
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true`,
    cliCommand: "$ promtool query instant 'rate(http_requests_total[5m])'",
    cliOutput: [
      "p95 Response Latency: 42ms | CPU: 38.4%",
      "Active Firing Alerts: 0",
      "✓ Ingesting 15.4k time-series metrics/min",
    ],
  },
  {
    id: "iac",
    title: "Infrastructure as Code",
    tabLabel: "Terraform & Ansible",
    icon: Code,
    accentClass: "text-indigo-500 dark:text-indigo-400",
    summary:
      "Reproducible, modular multi-cloud infrastructure provisioned with Terraform state locking and hardened via idempotent Ansible playbooks.",
    highlights: [
      "Immutable VPC, EKS, and IAM baseline modules",
      "Remote state locking & drift verification in CI",
      "Idempotent node hardening & runtime setup",
    ],
    filename: "main.tf",
    code: `provider "aws" {
  region = "eu-central-1"
}

module "eks_cluster" {
  source          = "./modules/eks"
  cluster_name    = "prod-platform-eks"
  cluster_version = "1.31"
  node_groups = {
    core = { instance_types = ["t3.medium"], desired_size = 3 }
  }
}`,
    cliCommand: "$ terraform apply -auto-approve",
    cliOutput: [
      "module.eks_cluster.aws_eks_cluster.main: Creating...",
      "Plan: 14 added, 0 changed, 0 destroyed.",
      "✓ Apply complete! Cluster endpoint ready.",
    ],
  },
]

export function DevOpsShowcaseSection() {
  const [activeTab, setActiveTab] = useState<BlueprintKey>("gitops")
  const [copied, setCopied] = useState(false)
  const [simulated, setSimulated] = useState<Record<BlueprintKey, boolean>>({
    gitops: true,
    observability: true,
    iac: true,
  })

  const current = BLUEPRINTS.find((b) => b.id === activeTab) ?? BLUEPRINTS[0]
  const Icon = current.icon

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard failure
    }
  }

  const rerunSimulation = () => {
    setSimulated((prev) => ({ ...prev, [current.id]: false }))
    window.setTimeout(() => {
      setSimulated((prev) => ({ ...prev, [current.id]: true }))
    }, 350)
  }

  return (
    <OptimizedSection className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/35">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-mono font-semibold border border-primary/20 mb-4">
            PRODUCTION BLUEPRINTS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Platform Engineering Stack</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Declarative GitOps workflows, observability pipelines, and reproducible Infrastructure as Code.
          </p>
        </div>

        {/* Blueprint Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {BLUEPRINTS.map((item) => {
            const TabIcon = item.icon
            const isActive = item.id === activeTab
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-md"
                    : "bg-card/80 text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                <TabIcon className="h-4 w-4" />
                {item.tabLabel}
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-center"
          >
            <div className="min-w-0 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-card border border-border shadow-sm">
                  <Icon className={`h-7 w-7 ${current.accentClass}`} />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold">{current.title}</h3>
              </div>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                {current.summary}
              </p>

              <ul className="space-y-3">
                {current.highlights.map((bullet, idx) => (
                  <li key={bullet} className="flex items-center gap-3 text-sm sm:text-base">
                    {idx === 0 ? (
                      <ShieldCheck className={`h-5 w-5 shrink-0 ${current.accentClass}`} />
                    ) : idx === 1 ? (
                      <Zap className={`h-5 w-5 shrink-0 ${current.accentClass}`} />
                    ) : (
                      <Activity className={`h-5 w-5 shrink-0 ${current.accentClass}`} />
                    )}
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Console Window */}
            <div className="dark-surface min-w-0 w-full rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden font-mono text-xs sm:text-sm text-slate-200">
              <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-3 bg-slate-900/90 border-b border-slate-800">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500/80 shrink-0" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500/80 shrink-0" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/80 shrink-0" />
                  <span className="ml-1 sm:ml-2 text-slate-400 text-xs truncate">{current.filename}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={rerunSimulation}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs transition-colors"
                  >
                    <Play className="h-3 w-3" />
                    Run
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 text-xs transition-colors"
                  >
                    {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <pre className="p-5 overflow-x-auto text-xs leading-relaxed text-cyan-200/90 border-b border-slate-800">
                <code>{current.code}</code>
              </pre>

              <div className="p-5 bg-black/50 space-y-1.5 text-xs">
                <div className="text-emerald-400">{current.cliCommand}</div>
                {simulated[current.id] ? (
                  current.cliOutput.map((line) => (
                    <motion.div
                      key={line}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={line.startsWith("✓") ? "text-emerald-400 font-semibold" : "text-slate-300"}
                    >
                      {line}
                    </motion.div>
                  ))
                ) : (
                  <div className="text-amber-400 animate-pulse">Executing pipeline command...</div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </OptimizedSection>
  )
}
