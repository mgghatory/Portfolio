"use client"

import { Server, Globe, Terminal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { PROFILE } from "@/data/portfolio"

export function StatusFooter() {
  return (
    <footer className="w-full border-t border-border bg-card/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs font-mono text-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="outline" className="gap-2 font-mono text-xs bg-background/60">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {PROFILE.availability}
            </span>
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5">
            <Globe size={13} className="text-primary" />
            <span>region: {PROFILE.cloudRegion}</span>
          </div>

          <Separator orientation="vertical" className="hidden sm:block h-3.5" />

          <div className="flex items-center gap-1.5">
            <Terminal size={13} className="text-primary" />
            <span>Next.js 15 · shadcn/ui · Three.js</span>
          </div>

          <Separator orientation="vertical" className="hidden sm:block h-3.5" />

          <div className="flex items-center gap-1.5">
            <Server size={13} className="text-primary" />
            <span>v3.0.0</span>
          </div>
        </div>
      </div>

      <Separator />

      <div className="py-4 pb-20 sm:pb-4 text-center text-xs text-muted-foreground px-4 font-mono">
        <p>
          &copy; {new Date().getFullYear()} {PROFILE.name} — {PROFILE.role}
        </p>
      </div>
    </footer>
  )
}
