"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "motion/react"
import {
  Cloud,
  Server,
  Database,
  Code,
  Container,
  AlertTriangle,
  RefreshCw,
  ShieldAlert,
  Settings,
  GitBranch,
  Github,
  Box,
  LayoutGrid,
} from "lucide-react"
import type { SkillIconKey, SkillItem } from "@/data/portfolio"
import type { ClusterStatus } from "@/components/three/ClusterChaosScene"
import { PushableButton } from "@/components/ui/pushable-button"
import { useUiSound } from "@/components/SoundProvider"

const ClusterChaosScene = dynamic(
  () => import("@/components/three/ClusterChaosScene").then((m) => m.ClusterChaosScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] sm:h-[340px] w-full rounded-3xl border border-border/60 bg-muted/30 animate-pulse mb-10" />
    ),
  },
)

interface SkillClusterProps {
  skills: Record<string, SkillItem[]>
}

const ICON_MAP: Record<SkillIconKey, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  cloud: Cloud,
  container: Container,
  server: Server,
  settings: Settings,
  gitBranch: GitBranch,
  code: Code,
  database: Database,
  github: Github,
}

function getDeterministicOffset(index: number, catIndex: number) {
  const seed = index * 13 + catIndex * 7 + 3
  return {
    rotate: Math.sin(seed) * 9,
    x: Math.cos(seed * 1.4) * 10,
    y: Math.sin(seed * 1.9) * 10,
  }
}

export function SkillCluster({ skills }: SkillClusterProps) {
  const { playClick, playChaosAlert, playHealChime } = useUiSound()
  const [clusterStatus, setClusterStatus] = useState<ClusterStatus>("healthy")
  const [viewMode, setViewMode] = useState<"split" | "3d" | "grid">("split")
  const [logs, setLogs] = useState<string[]>([])
  const timersRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const triggerChaos = useCallback(() => {
    if (clusterStatus !== "healthy") return
    clearTimers()
    playChaosAlert()
    setClusterStatus("chaos")
    setLogs([
      "> [ALERT] Anomaly detected across worker nodes",
      "> [CRITICAL] 14 pods entering CrashLoopBackOff",
      "> [CRITICAL] East-West CNI network partition",
    ])

    const t1 = window.setTimeout(() => {
      setClusterStatus("healing")
      setLogs((prev) => [
        ...prev,
        "> [KUBE-CTRL] Initiating self-healing reconciliation...",
        "> [K8S] Rescheduling replica sets & restoring mesh...",
        "> [SUCCESS] All namespaces converged to Healthy",
      ])
    }, 2000)

    const t2 = window.setTimeout(() => {
      setClusterStatus("healthy")
      setLogs([])
      playHealChime()
    }, 4500)

    timersRef.current.push(t1, t2)
  }, [clusterStatus, clearTimers, playChaosAlert, playHealChime])

  useEffect(() => {
    const onTerminalChaos = () => triggerChaos()
    window.addEventListener("devops:trigger-chaos", onTerminalChaos)
    return () => window.removeEventListener("devops:trigger-chaos", onTerminalChaos)
  }, [triggerChaos])

  const chaosActive = clusterStatus === "chaos"
  const isHealing = clusterStatus === "healing"

  return (
    <div className="w-full relative">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
        <div className="inline-flex items-center justify-center rounded-full border border-border bg-card/70 p-1 backdrop-blur-md w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              playClick()
              setViewMode("split")
            }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-colors whitespace-nowrap ${
              viewMode === "split" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Split View
          </button>
          <button
            type="button"
            onClick={() => {
              playClick()
              setViewMode("3d")
            }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-colors whitespace-nowrap ${
              viewMode === "3d" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Box size={13} />
            3D Topology
          </button>
          <button
            type="button"
            onClick={() => {
              playClick()
              setViewMode("grid")
            }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-colors whitespace-nowrap ${
              viewMode === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutGrid size={13} />
            Bento Grid
          </button>
        </div>

        <PushableButton
          variant={isHealing ? "emerald" : "danger"}
          onClick={triggerChaos}
          disabled={clusterStatus !== "healthy"}
          className="font-mono text-xs w-full sm:w-auto"
          fullWidth
        >
          {chaosActive ? (
            <AlertTriangle size={14} />
          ) : isHealing ? (
            <RefreshCw size={14} className="animate-spin" />
          ) : (
            <ShieldAlert size={14} />
          )}
          {chaosActive ? "CRITICAL ERROR" : isHealing ? "SELF-HEALING..." : "INJECT CHAOS"}
        </PushableButton>
      </div>

      {/* Controller Log Overlay */}
      <AnimatePresence>
        {clusterStatus !== "healthy" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-[90] bg-slate-950/95 text-emerald-400 p-4 rounded-2xl font-mono text-xs border border-emerald-500/40 shadow-2xl max-w-sm w-[calc(100vw-3rem)] pointer-events-none backdrop-blur-xl"
          >
            <div className="flex items-center gap-2 mb-2 border-b border-emerald-500/25 pb-2">
              <span
                className={`w-2 h-2 rounded-full animate-pulse ${
                  chaosActive ? "bg-red-500" : "bg-emerald-500"
                }`}
              />
              <span className="font-bold tracking-wider">KUBE-CONTROLLER</span>
            </div>
            <div className="space-y-1">
              {logs.slice(-4).map((log, i) => (
                <div key={i} className={log.includes("CRITICAL") || log.includes("ALERT") ? "text-red-400" : "text-emerald-400"}>
                  {log}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Topology Visualizer */}
      {viewMode !== "grid" && (
        <ClusterChaosScene categories={skills} status={clusterStatus} />
      )}

      {/* Deterministic Bento Grid */}
      {viewMode !== "3d" &&
        Object.entries(skills).map(([category, skillList], catIndex) => (
          <div key={category} className="mb-14 last:mb-0">
            <div className="flex items-center gap-4 mb-6">
              <div className={`p-3 rounded-2xl border border-border/60 ${getCategoryColor(category)}`}>
                {getCategoryIcon(category)}
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight">{category}</h3>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                  namespace: {skillList[0]?.namespace ?? "default"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[132px] sm:auto-rows-[155px] gap-3 sm:gap-4">
              {skillList.map((skill, index) => {
                const Icon = ICON_MAP[skill.icon] ?? Code
                const chaosOffset = getDeterministicOffset(index, catIndex)
                const isLarge = index === 0
                const spanClass = isLarge
                  ? "col-span-2 row-span-2"
                  : index === 3 && skillList.length > 4
                    ? "col-span-2 row-span-1"
                    : "col-span-1 row-span-1"

                return (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, scale: 0.94, y: 16 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    animate={
                      chaosActive
                        ? {
                            rotate: chaosOffset.rotate,
                            x: chaosOffset.x,
                            y: chaosOffset.y,
                            scale: 0.96,
                          }
                        : { rotate: 0, x: 0, y: 0, scale: 1 }
                    }
                    transition={{
                      type: "spring",
                      stiffness: isHealing ? 120 : 240,
                      damping: isHealing ? 20 : 16,
                    }}
                    whileHover={!chaosActive ? { scale: 1.02, y: -3 } : undefined}
                    className={`@container relative group h-full ${spanClass}`}
                  >
                    <div
                      className={`w-full h-full rounded-2xl sm:rounded-3xl p-3.5 @xs:p-5 overflow-hidden transition-colors duration-300 backdrop-blur-xl border flex flex-col justify-between ${
                        chaosActive
                          ? "bg-red-500/10 border-red-500/40"
                          : isHealing
                            ? "bg-emerald-500/5 border-emerald-500/40"
                            : "bg-card/75 border-border/70 hover:border-cyan-500/40 shadow-sm hover:shadow-lg"
                      }`}
                    >
                      <div className="absolute top-4 right-4 flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            chaosActive
                              ? "bg-red-500"
                              : isHealing
                                ? "bg-amber-500 animate-pulse"
                                : "bg-emerald-500 animate-pulse"
                          }`}
                        />
                      </div>

                      <div
                        className={`p-2.5 rounded-2xl self-start ${
                          isLarge ? "w-14 h-14 flex items-center justify-center bg-muted/60" : ""
                        }`}
                      >
                        <Icon
                          size={isLarge ? 30 : 22}
                          strokeWidth={1.75}
                          className={`${
                            chaosActive
                              ? "text-red-500"
                              : "text-foreground group-hover:text-blue-600 dark:group-hover:text-cyan-400"
                          } transition-colors`}
                        />
                      </div>

                      <div className="mt-auto pt-2 sm:pt-3 min-w-0">
                        <div className={`${isLarge ? "text-xl @[260px]:text-2xl" : "text-sm @[180px]:text-base"} font-bold tracking-tight mb-1 sm:mb-1.5 truncate`}>
                          {skill.name}
                        </div>
                        <div
                          className={`text-[10px] sm:text-xs font-mono inline-block max-w-full truncate px-2 sm:px-2.5 py-0.5 rounded-md border ${
                            chaosActive
                              ? "bg-red-500/15 border-red-500/30 text-red-500"
                              : isHealing
                                ? "bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400"
                                : "bg-muted/60 border-border text-muted-foreground"
                          }`}
                        >
                          {chaosActive ? "CrashLoopBackOff" : isHealing ? "ContainerCreating" : `Running · ${skill.proficiency}%`}
                        </div>
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted overflow-hidden rounded-b-3xl">
                        <motion.div
                          className={`h-full ${
                            chaosActive
                              ? "bg-red-500"
                              : isHealing
                                ? "bg-gradient-to-r from-amber-500 to-emerald-500"
                                : "bg-gradient-to-r from-blue-600 to-cyan-400"
                          }`}
                          initial={{ width: "30%" }}
                          animate={{ width: chaosActive ? "8%" : `${skill.proficiency}%` }}
                          transition={{ duration: 0.9, ease: "easeInOut" }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        ))}
    </div>
  )
}

function getCategoryColor(category: string) {
  if (category.includes("Cloud")) return "bg-blue-500/10 text-blue-600 dark:text-blue-400"
  if (category.includes("DevOps")) return "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
  if (category.includes("Infrastructure")) return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
  return "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
}

function getCategoryIcon(category: string) {
  if (category.includes("Cloud")) return <Cloud size={22} strokeWidth={1.75} />
  if (category.includes("DevOps")) return <Container size={22} strokeWidth={1.75} />
  if (category.includes("Infrastructure")) return <Server size={22} strokeWidth={1.75} />
  return <Code size={22} strokeWidth={1.75} />
}
