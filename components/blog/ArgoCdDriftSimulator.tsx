"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { GitBranch, RefreshCw, AlertTriangle, CheckCircle2, Plus, Minus, ShieldCheck } from "lucide-react"
import { useUiSound } from "@/components/SoundProvider"
import { PushableButton } from "@/components/ui/pushable-button"

export function ArgoCdDriftSimulator() {
  const { playClick, playChaosAlert, playHealChime } = useUiSound()
  const [gitReplicas] = useState(3)
  const [liveReplicas, setLiveReplicas] = useState(3)
  const [selfHeal, setSelfHeal] = useState(true)
  const [reconciling, setReconciling] = useState(false)
  const [eventLog, setEventLog] = useState<string>("Cluster matches Git HEAD (8f3c91a)")
  const timerRef = useRef<number | null>(null)

  const inSync = liveReplicas === gitReplicas

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const triggerSync = (reason: string) => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setReconciling(true)
    setEventLog(reason)
    timerRef.current = window.setTimeout(() => {
      setLiveReplicas(gitReplicas)
      setReconciling(false)
      setEventLog("✓ Reconciled live state to Git desired state (3/3 pods Ready)")
      playHealChime()
    }, 1100)
  }

  const simulateDrift = (nextCount: number, cmd: string) => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setLiveReplicas(nextCount)
    setReconciling(false)
    playChaosAlert()
    setEventLog(`⚠ Drift detected after "${cmd}" — live=${nextCount}, git=${gitReplicas}`)

    if (selfHeal) {
      timerRef.current = window.setTimeout(() => {
        triggerSync("ArgoCD selfHeal=true detected drift -> reconciling...")
      }, 1300)
    }
  }

  return (
    <div className="not-prose my-8 rounded-2xl border border-cyan-500/30 bg-card/85 backdrop-blur-xl shadow-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-muted/50 border-b border-border/70">
        <div className="flex items-center gap-2.5">
          <GitBranch className="h-4 w-4 text-cyan-500" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            Interactive GitOps Drift Simulator
          </span>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-mono">
          <input
            type="checkbox"
            checked={selfHeal}
            onChange={(e) => {
              const checked = e.target.checked
              playClick()
              setSelfHeal(checked)
              if (checked && liveReplicas !== gitReplicas) {
                triggerSync("selfHeal enabled -> reconciling existing drift...")
              }
            }}
            className="accent-cyan-500 h-4 w-4 rounded"
          />
          <span>selfHeal: <strong className={selfHeal ? "text-emerald-500" : "text-muted-foreground"}>{String(selfHeal)}</strong></span>
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-4 p-4 sm:p-5">
        {/* Git Desired State */}
        <div className="min-w-0 rounded-xl border border-border bg-background/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-muted-foreground">Git Source of Truth</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20">
              HEAD: main
            </span>
          </div>
          <pre className="text-xs font-mono text-foreground/90 bg-muted/50 rounded-lg p-3 overflow-x-auto">
{`spec:
  replicas: ${gitReplicas}
  template:
    image: api:v2.4.0`}
          </pre>
        </div>

        {/* Live Cluster State */}
        <div className="min-w-0 rounded-xl border border-border bg-background/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-muted-foreground">Live K8s Cluster</span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${
                reconciling
                  ? "bg-blue-500/10 text-blue-500 border-blue-500/30"
                  : inSync
                    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                    : "bg-amber-500/15 text-amber-500 border-amber-500/40"
              }`}
            >
              {reconciling ? (
                <RefreshCw className="h-3 w-3 animate-spin" />
              ) : inSync ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <AlertTriangle className="h-3 w-3" />
              )}
              {reconciling ? "Syncing..." : inSync ? "Synced" : "OutOfSync"}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 min-h-[56px] items-center">
            <AnimatePresence>
              {Array.from({ length: liveReplicas }).map((_, idx) => (
                <motion.div
                  key={`pod-${idx}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  className={`px-2.5 py-1.5 rounded-lg border font-mono text-[11px] ${
                    inSync
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                  }`}
                >
                  pod-{idx + 1}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Controls & Status Bar */}
      <div className="px-5 pb-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => simulateDrift(1, "kubectl scale --replicas=1")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 text-xs font-mono transition-colors"
          >
            <Minus className="h-3.5 w-3.5" />
            Scale Down (Drift to 1)
          </button>

          <button
            type="button"
            onClick={() => simulateDrift(5, "kubectl scale --replicas=5")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 text-xs font-mono transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Rogue Pods (5)
          </button>

          {!inSync && !reconciling && (
            <PushableButton
              variant="emerald"
              onClick={() => {
                playClick()
                triggerSync("Manual sync triggered -> argocd app sync...")
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="font-mono text-xs">argocd app sync</span>
            </PushableButton>
          )}
        </div>

        <div className="rounded-lg bg-slate-950 text-slate-300 px-3.5 py-2.5 font-mono text-xs border border-slate-800">
          <span className="text-cyan-400 mr-2">$</span>
          {eventLog}
        </div>
      </div>
    </div>
  )
}
