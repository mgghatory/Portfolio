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
        bg: "#090d16",
        fog: "#090d16",
        corePrimary: "#6366f1",
        coreSecondary: "#3b82f6",
        accentCyan: "#60a5fa",
        accentIndigo: "#818cf8",
        gridColor: "#1e293b",
        lineColor: "#6366f1",
        nodeHealthy: "#10b981",
        nodeAlert: "#ef4444",
        nodeHealing: "#f59e0b",
        globeCore: "#0f1624",
        globeLand: "#3b82f6",
        globeAtmosphere: "#6366f1",
        tubeSheath: "#94a3b8",
      }
    }

    return {
      isDark: false,
      bg: "#f6f8fc",
      fog: "#f6f8fc",
      corePrimary: "#4f46e5",
      coreSecondary: "#3b82f6",
      accentCyan: "#2563eb",
      accentIndigo: "#4338ca",
      gridColor: "#dce3ee",
      lineColor: "#4f46e5",
      nodeHealthy: "#059669",
      nodeAlert: "#dc2626",
      nodeHealing: "#d97706",
      globeCore: "#e8eef7",
      globeLand: "#4f46e5",
      globeAtmosphere: "#3b82f6",
      tubeSheath: "#64748b",
    }
  }, [isDark])
}
