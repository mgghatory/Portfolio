"use client"

import React from "react"
import { Check, CircleDashed, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export interface AiTaskItem {
  id: string
  label: string
  detail?: string
  status?: "done" | "active" | "pending"
}

interface AiTaskListProps {
  title?: string
  statusBadge?: string
  tasks: AiTaskItem[]
  className?: string
}

export function AiTaskList({
  title = "Execution Plan",
  statusBadge = "Verified",
  tasks,
  className,
}: AiTaskListProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border liquid-glass p-4 text-left",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
      />

      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border/70">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
          {title}
        </span>
        {statusBadge && (
          <Badge
            variant="outline"
            className="font-mono text-[10px] px-2 py-0 h-5 bg-accent text-accent-foreground border-emerald-600/25 dark:border-emerald-400/25"
          >
            {statusBadge}
          </Badge>
        )}
      </div>

      <ul className="space-y-2.5">
        {tasks.map((task) => {
          const status = task.status ?? "done"
          return (
            <li key={task.id} className="flex items-start gap-2.5 text-xs sm:text-sm">
              {status === "done" ? (
                <span className="mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent text-accent-foreground shrink-0">
                  <Check className="h-3 w-3" />
                </span>
              ) : status === "active" ? (
                <Loader2 className="mt-0.5 h-4 w-4 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <CircleDashed className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
              )}

              <div className="min-w-0 flex-1">
                <div className="font-medium text-foreground leading-snug">{task.label}</div>
                {task.detail && (
                  <p className="text-xs font-mono text-muted-foreground mt-0.5">
                    {task.detail}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
