"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "motion/react"
import { Code, Container, GitBranch, Server, Settings, Zap, Database, Workflow } from "lucide-react"
import { OptimizedSection } from "@/components/OptimizedSection"
import { DEVOPS_STAGES } from "@/data/portfolio"

const DevOpsInfinityScene = dynamic(
  () => import("@/components/three/DevOpsInfinityScene").then((m) => m.DevOpsInfinityScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] lg:h-[440px] w-full rounded-3xl border border-border/60 bg-muted/30 animate-pulse" />
    ),
  },
)

const STAGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  plan: Workflow,
  code: Code,
  build: Container,
  test: Zap,
  release: GitBranch,
  deploy: Server,
  operate: Database,
  monitor: Settings,
}

export function DevOpsLifecycle() {
  const [activeStageId, setActiveStageId] = useState<string | null>("deploy")
  const activeStage = DEVOPS_STAGES.find((s) => s.id === activeStageId) ?? DEVOPS_STAGES[5]

  return (
    <OptimizedSection className="py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-mono font-semibold border border-cyan-500/20">
            END-TO-END 3D PIPELINE
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-500 dark:from-cyan-400 dark:via-blue-400 dark:to-indigo-400">
            DevOps Lifecycle
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Interactive 3D continuous delivery loop connecting planning, automated builds, GitOps deployment, and real-time observability.
          </p>
        </motion.div>

        {/* Desktop & Tablet 3D Interactive Infinity Loop */}
        <div className="hidden md:block space-y-6">
          <div className="relative">
            <DevOpsInfinityScene
              activeStageId={activeStageId}
              onSelectStage={setActiveStageId}
            />

            {/* Docked Telemetry Stage Readout */}
            <AnimatePresence mode="wait">
              {activeStage && (
                <motion.div
                  key={activeStage.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 rounded-2xl border border-border/70 bg-card/80 backdrop-blur-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-lg"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-xl border ${activeStage.bgClass} ${activeStage.borderClass} ${activeStage.textClass}`}
                    >
                      {(() => {
                        const Icon = STAGE_ICONS[activeStage.id] ?? Workflow
                        return <Icon className="h-5 w-5" />
                      })()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className={`text-lg font-bold ${activeStage.textClass}`}>
                          {activeStage.label}
                        </h3>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {activeStage.phase === "dev" ? "Continuous Integration" : "Continuous Operations"}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{activeStage.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activeStage.tools.map((tool) => (
                      <span
                        key={tool}
                        className="px-3 py-1 rounded-lg bg-muted/70 border border-border text-xs font-mono text-foreground"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Accessible Keyboard Stage Selector Strip */}
          <div className="flex flex-wrap justify-center gap-2">
            {DEVOPS_STAGES.map((stage) => {
              const Icon = STAGE_ICONS[stage.id] ?? Workflow
              const isActive = activeStageId === stage.id
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageId(stage.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-mono font-medium border transition-all ${
                    isActive
                      ? `${stage.bgClass} ${stage.borderClass} ${stage.textClass} shadow-sm scale-105`
                      : "bg-card/50 border-border text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {stage.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Mobile Vertical Timeline */}
        <div className="md:hidden relative px-2">
          <div className="absolute left-8 top-4 bottom-4 w-0.5 bg-gradient-to-b from-blue-500/30 via-indigo-500/30 to-cyan-500/30" />
          <div className="space-y-6">
            {DEVOPS_STAGES.map((stage, index) => {
              const Icon = STAGE_ICONS[stage.id] ?? Workflow
              return (
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="relative flex items-start gap-4"
                >
                  <div
                    className={`relative flex-shrink-0 w-12 h-12 rounded-full border-2 bg-card flex items-center justify-center z-10 ${stage.borderClass}`}
                  >
                    <Icon className={`w-5 h-5 ${stage.textClass}`} />
                  </div>
                  <div className="pt-1 flex-1">
                    <h3 className={`text-base font-bold ${stage.textClass}`}>{stage.label}</h3>
                    <p className="text-muted-foreground text-sm mt-0.5">{stage.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {stage.tools.map((t) => (
                        <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </OptimizedSection>
  )
}
