"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { Globe, Wifi } from "lucide-react"
import { CLOUD_REGIONS, type CloudRegion } from "@/data/portfolio"

const LatencyGlobeScene = dynamic(
  () => import("@/components/three/LatencyGlobeScene").then((m) => m.LatencyGlobeScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] sm:h-[380px] w-full animate-pulse bg-muted/30" />
    ),
  },
)

export function GlobalLatencyMap() {
  const [selectedRegion, setSelectedRegion] = useState<CloudRegion>(
    CLOUD_REGIONS.find((r) => r.id === "eu-central") ?? CLOUD_REGIONS[0],
  )

  return (
    <div className="relative w-full rounded-2xl border border-border/70 bg-card/70 backdrop-blur-xl overflow-hidden shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-border/60 bg-muted/30">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Globe className="text-cyan-500 h-4 w-4 shrink-0" />
            <h3 className="font-bold text-sm truncate">3D Global Cloud Latency</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-mono mt-0.5">
            <Wifi size={11} className="text-emerald-500 shrink-0" />
            <span className="truncate">Origin: Giza, EG · Drag to orbit</span>
          </div>
        </div>

        <div className="text-left sm:text-right font-mono text-xs shrink-0">
          <div className="font-semibold text-cyan-600 dark:text-cyan-400">{selectedRegion.region}</div>
          <div className="text-emerald-600 dark:text-emerald-400">{selectedRegion.latencyMs}ms RTT</div>
        </div>
      </div>

      <LatencyGlobeScene
        selectedRegionId={selectedRegion.id}
        onSelectRegion={setSelectedRegion}
      />

      <div className="flex flex-wrap gap-1.5 px-3 py-2.5 border-t border-border/60 bg-muted/20">
        {CLOUD_REGIONS.filter((r) => !r.isOrigin).map((region) => {
          const active = selectedRegion.id === region.id
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors border ${
                active
                  ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-600 dark:text-cyan-300 font-semibold"
                  : "bg-background/50 border-border/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {region.name} ({region.latencyMs}ms)
            </button>
          )
        })}
      </div>
    </div>
  )
}
