"use client"

import React, { useState, useEffect } from "react"
import { Activity, Server, Globe, Wifi } from "lucide-react"
import { PROFILE } from "@/data/portfolio"

export function StatusFooter() {
  const [latency, setLatency] = useState(24)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLatency((prev) => Math.max(12, Math.min(68, prev + (Math.random() > 0.5 ? 2 : -2))))
    }, 2500)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <footer className="w-full border-t border-border/70 bg-card/60 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:flex md:items-center md:justify-between text-xs sm:text-sm font-mono text-muted-foreground">
        <div className="flex items-center gap-6 mb-4 md:mb-0">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              All Systems Operational
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <Activity size={14} />
            <span>Uptime: 99.99%</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <Globe size={14} />
            <span>region: {PROFILE.cloudRegion}</span>
          </div>

          <div className="flex items-center gap-2">
            <Wifi size={14} className={latency > 50 ? "text-amber-500" : "text-emerald-500"} />
            <span>{latency}ms</span>
          </div>

          <div className="flex items-center gap-2">
            <Server size={14} />
            <span>v3.0.0-r3f</span>
          </div>
        </div>
      </div>

      <div className="border-t border-border/50 py-4 pb-20 sm:pb-4 text-center text-xs text-muted-foreground px-4">
        <p>
          &copy; {new Date().getFullYear()} {PROFILE.name}. Architected with Next.js &amp; Three.js.
        </p>
      </div>
    </footer>
  )
}
