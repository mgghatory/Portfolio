"use client"

import React, { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"
import { toast } from "sonner"
import { Check, Copy, CornerDownLeft, Terminal as TerminalIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export interface AiTerminalTab {
  id: string
  label: string
  output: string
  badge?: string
}

interface AiTerminalProps {
  title?: string
  tabs?: AiTerminalTab[]
  defaultTabId?: string
  output?: string
  statusLabel?: string
  interactiveRun?: boolean
  className?: string
  bodyClassName?: string
}

function renderStyledLine(line: string, index: number) {
  const trimmed = line.trim()

  if (trimmed.startsWith("$ ") || trimmed.startsWith("> ")) {
    return (
      <div key={index} className="text-foreground font-semibold whitespace-pre">
        {line}
      </div>
    )
  }

  if (trimmed.startsWith("✔") || trimmed.includes("Running") || trimmed.includes("ACTIVE")) {
    const checkMatch = line.match(/^(\s*✔\s+)(\S+)([\s\S]*)$/)
    if (checkMatch) {
      return (
        <div key={index} className="whitespace-pre">
          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
            {checkMatch[1]}
          </span>
          <span className="text-foreground font-semibold">{checkMatch[2]}</span>
          <span className="text-muted-foreground">{checkMatch[3]}</span>
        </div>
      )
    }

    return (
      <div key={index} className="text-emerald-700 dark:text-emerald-400 font-medium whitespace-pre">
        {line}
      </div>
    )
  }

  if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
    return (
      <div key={index} className="text-muted-foreground whitespace-pre">
        {line}
      </div>
    )
  }

  return (
    <div key={index} className="text-muted-foreground whitespace-pre">
      {line}
    </div>
  )
}

export function AiTerminal({
  title = "muhammad@gamal ~ zsh",
  tabs,
  defaultTabId,
  output,
  statusLabel = "zsh",
  interactiveRun = true,
  className,
  bodyClassName,
}: AiTerminalProps) {
  const prefersReducedMotion = useReducedMotion()
  const initialTab = defaultTabId ?? tabs?.[0]?.id ?? ""
  const [activeTabId, setActiveTabId] = useState(initialTab)
  const [copied, setCopied] = useState(false)

  const currentTab = tabs?.find((t) => t.id === activeTabId) ?? tabs?.[0]
  const activeOutput = currentTab?.output ?? output ?? ""
  const lines = activeOutput.split("\n")

  const [visibleLines, setVisibleLines] = useState<number>(lines.length)
  const [isStreaming, setIsStreaming] = useState(false)
  const streamTimerRef = useRef<number | null>(null)

  const clearStreamTimer = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current)
      streamTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => clearStreamTimer()
  }, [])

  const runSequence = (targetCount: number) => {
    clearStreamTimer()
    if (prefersReducedMotion || targetCount <= 1) {
      setVisibleLines(targetCount)
      setIsStreaming(false)
      return
    }

    setVisibleLines(1)
    setIsStreaming(true)
    let current = 1
    streamTimerRef.current = window.setInterval(() => {
      current += 1
      setVisibleLines(current)
      if (current >= targetCount) {
        clearStreamTimer()
        setIsStreaming(false)
      }
    }, 115)
  }

  const handleTabChange = (nextTabId: string) => {
    setActiveTabId(nextTabId)
    const nextTab = tabs?.find((t) => t.id === nextTabId)
    const nextLines = (nextTab?.output ?? output ?? "").split("\n")
    runSequence(nextLines.length)
  }

  const handleReplay = () => {
    runSequence(lines.length)
  }

  const handleCopy = async () => {
    if (!activeOutput) return
    try {
      await navigator.clipboard.writeText(activeOutput)
      setCopied(true)
      toast.success("Terminal output copied to clipboard")
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error("Unable to copy terminal output")
    }
  }

  const displayedLines = lines.slice(0, visibleLines)

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border liquid-glass-elevated text-left",
        className,
      )}
    >
      {/* Top 1px Liquid Glass specular rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
      />

      {/* macOS Glass Terminal Chrome Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-border/70 bg-background/45 backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80 ring-1 ring-black/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/85 ring-1 ring-black/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/85 ring-1 ring-black/10" />
          </div>
          <span className="h-3.5 w-px bg-border hidden sm:inline-block" aria-hidden="true" />
          <div className="flex items-center gap-1.5 min-w-0">
            <TerminalIcon className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="font-mono text-xs font-medium text-foreground truncate">
              {title}
            </span>
          </div>
          {statusLabel && (
            <Badge
              variant="secondary"
              className="hidden sm:inline-flex font-mono text-[10px] px-1.5 py-0 h-5 bg-accent text-accent-foreground border border-emerald-600/20 dark:border-emerald-400/20"
            >
              {statusLabel}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {tabs && tabs.length > 0 && (
            <Tabs value={currentTab?.id ?? ""} onValueChange={handleTabChange}>
              <TabsList className="h-7 p-0.5 bg-background/65 border border-border">
                {tabs.map((tab) => (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className="h-6 px-2 text-[11px] font-mono"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}

          {interactiveRun && (
            <Tooltip>
              <TooltipTrigger asChild>
                <LiquidMetalButton
                  type="button"
                  size="sm"
                  onClick={handleReplay}
                  className="h-6 px-2.5 text-[11px] font-mono gap-1"
                >
                  <span>{isStreaming ? "..." : "Run"}</span>
                  <CornerDownLeft className="h-3 w-3" />
                </LiquidMetalButton>
              </TooltipTrigger>
              <TooltipContent side="bottom">Replay terminal command</TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-lg hover:bg-muted"
                onClick={handleCopy}
                aria-label="Copy terminal output"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              {copied ? "Copied!" : "Copy snippet"}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Monospace Stream Body */}
      <ScrollArea className={cn("w-full", bodyClassName)}>
        <div className="p-4 font-mono text-[11.5px] sm:text-xs leading-relaxed min-w-0 overflow-x-auto space-y-0.5">
          {displayedLines.map((line, i) => renderStyledLine(line, i))}
          {isStreaming && (
            <span
              aria-hidden="true"
              className="inline-block w-2 h-3.5 bg-emerald-600 dark:bg-emerald-400 animate-pulse align-middle"
            />
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
