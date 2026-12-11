"use client"

import { useMemo } from "react"
import { useTheme } from "next-themes"

export interface SceneThemePalette {
  isDark: boolean
  bg: string
  fog: string
  corePrimary: string
  coreSecondary: string
  accentCyan: string
  accentIndigo: string
  gridColor: string
  lineColor: string
  nodeHealthy: string
  nodeAlert: string
  nodeHealing: string
  globeCore: string
  globeLand: string
  globeAtmosphere: string
  tubeSheath: string
}

export function useSceneTheme(): SceneThemePalette {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme !== "light"

  return useMemo(() => {
    if (isDark) {
      return {
        isDark: true,
        bg: "#060913",
        fog: "#060913",
        corePrimary: "#22d3ee",
        coreSecondary: "#6366f1",
        accentCyan: "#38bdf8",
        accentIndigo: "#818cf8",
        gridColor: "#1e293b",
        lineColor: "#38bdf8",
        nodeHealthy: "#10b981",
        nodeAlert: "#ef4444",
        nodeHealing: "#f59e0b",
        globeCore: "#091122",
        globeLand: "#38bdf8",
        globeAtmosphere: "#22d3ee",
        tubeSheath: "#94a3b8",
      }
    }

    return {
      isDark: false,
      bg: "#f8fafc",
      fog: "#f8fafc",
      corePrimary: "#2563eb",
      coreSecondary: "#0891b2",
      accentCyan: "#0284c7",
      accentIndigo: "#4f46e5",
      gridColor: "#cbd5e1",
      lineColor: "#2563eb",
      nodeHealthy: "#059669",
      nodeAlert: "#dc2626",
      nodeHealing: "#d97706",
      globeCore: "#e2e8f0",
      globeLand: "#1d4ed8",
      globeAtmosphere: "#0284c7",
      tubeSheath: "#64748b",
    }
  }, [isDark])
}
