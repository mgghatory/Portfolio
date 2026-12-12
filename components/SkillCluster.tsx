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
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { PushableButton } from "@/components/ui/pushable-button"
import { useUiSound } from "@/components/SoundProvider"

const ClusterChaosScene = dynamic(
  () => import("@/components/three/ClusterChaosScene").then((m) => m.ClusterChaosScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] sm:h-[340px] w-full rounded-xl border border-border bg-muted/30 animate-pulse mb-10" />
    ),
  },
)

interface SkillClusterProps {
  skills: Record<string, SkillItem[]>
}

const ICON_MAP: Record<
  SkillIconKey,
  React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>
> = {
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
        <Tabs
          value={viewMode}
          onValueChange={(v) => {
            playClick()
            setViewMode(v as "split" | "3d" | "grid")
          }}
          className="w-full sm:w-auto"
        >
          <TabsList className="w-full sm:w-auto liquid-glass-pill border">
            <TabsTrigger value="split" className="flex-1 sm:flex-initial font-mono text-xs px-3">
              Split View
            </TabsTrigger>
            <TabsTrigger value="3d" className="flex-1 sm:flex-initial font-mono text-xs px-3 gap-1.5">
              <Box size={13} />
              3D Topology
            </TabsTrigger>
            <TabsTrigger value="grid" className="flex-1 sm:flex-initial font-mono text-xs px-3 gap-1.5">
              <LayoutGrid size={13} />
              Tooling Matrix
            </TabsTrigger>
          </TabsList>
        </Tabs>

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
            className="fixed bottom-24 right-6 z-[90] bg-card/95 text-emerald-500 dark:text-emerald-400 p-4 rounded-xl font-mono text-xs border border-emerald-500/40 shadow-2xl max-w-sm w-[calc(100vw-3rem)] pointer-events-none backdrop-blur-xl"
          >
            <div className="flex items-center gap-2 mb-2 border-b border-border pb-2">
              <span
                className={`w-2 h-2 rounded-full animate-pulse ${
                  chaosActive ? "bg-red-500" : "bg-emerald-500"
                }`}
              />
              <span className="font-bold tracking-wider">KUBE-CONTROLLER</span>
            </div>
            <div className="space-y-1">
              {logs.slice(-4).map((log, i) => (
                <div
                  key={i}
                  className={
                    log.includes("CRITICAL") || log.includes("ALERT")
                      ? "text-red-500 dark:text-red-400"
                      : "text-emerald-600 dark:text-emerald-400"
                  }
                >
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

      {/* Categorized Production Tooling Matrix */}
      {viewMode !== "3d" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(skills).map(([category, skillList], catIndex) => (
            <Card key={category} className="liquid-glass gap-0 py-0 overflow-hidden">
              <CardHeader className="py-4 px-5 border-b border-border/70 bg-background/30 flex flex-row items-center justify-between gap-3 space-y-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg border border-border bg-accent text-accent-foreground shrink-0">
                    {getCategoryIcon(category)}
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-base font-bold tracking-tight truncate">
                      {category}
                    </CardTitle>
                    <p className="text-[11px] font-mono text-muted-foreground truncate">
                      ns/{skillList[0]?.namespace ?? "default"}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="font-mono text-[11px] shrink-0">
                  {skillList.length} tools
                </Badge>
              </CardHeader>

              <CardContent className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {skillList.map((skill, index) => {
                  const Icon = ICON_MAP[skill.icon] ?? Code
                  const chaosOffset = getDeterministicOffset(index, catIndex)

                  return (
                    <Tooltip key={skill.name}>
                      <TooltipTrigger asChild>
                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          animate={
                            chaosActive
                              ? {
                                  rotate: chaosOffset.rotate,
                                  x: chaosOffset.x,
                                  y: chaosOffset.y,
                                  scale: 0.97,
                                }
                              : { rotate: 0, x: 0, y: 0, scale: 1 }
                          }
                          transition={{
                            type: "spring",
                            stiffness: isHealing ? 120 : 240,
                            damping: isHealing ? 20 : 16,
                          }}
                          className={`rounded-xl border p-3.5 transition-colors flex flex-col gap-2.5 ${
                            chaosActive
                              ? "bg-destructive/10 border-destructive/50"
                              : isHealing
                                ? "bg-emerald-500/5 border-emerald-500/40"
                                : "liquid-glass-pill hover:border-primary/50"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Icon
                                size={17}
                                strokeWidth={1.75}
                                className={
                                  chaosActive
                                    ? "text-destructive shrink-0"
                                    : "text-emerald-700 dark:text-emerald-400 shrink-0"
                                }
                              />
                              <span className="font-semibold text-sm truncate">
                                {skill.name}
                              </span>
                            </div>
                            <Badge
                              variant={chaosActive ? "destructive" : "secondary"}
                              className="font-mono text-[10px] px-1.5 py-0 shrink-0"
                            >
                              {chaosActive
                                ? "CrashLoop"
                                : isHealing
                                  ? "Syncing"
                                  : `${skill.proficiency}%`}
                            </Badge>
                          </div>

                          <Progress
                            value={chaosActive ? 12 : skill.proficiency}
                            className="h-1.5"
                          />

                          <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                            <span className="truncate">{skill.podId}</span>
                            <span
                              className={
                                chaosActive
                                  ? "text-destructive"
                                  : isHealing
                                    ? "text-amber-500"
                                    : "text-emerald-600 dark:text-emerald-400"
                              }
                            >
                              {chaosActive ? "Degraded" : isHealing ? "Healing" : "Ready 1/1"}
                            </span>
                          </div>
                        </motion.div>
                      </TooltipTrigger>
                      <TooltipContent className="font-mono text-xs">
                        {skill.namespace}/{skill.podId} · {skill.name} ({skill.proficiency}%)
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function getCategoryIcon(category: string) {
  if (category.includes("Cloud")) return <Cloud size={18} strokeWidth={1.75} />
  if (category.includes("DevOps")) return <Container size={18} strokeWidth={1.75} />
  if (category.includes("Infrastructure")) return <Server size={18} strokeWidth={1.75} />
  return <Code size={18} strokeWidth={1.75} />
}
