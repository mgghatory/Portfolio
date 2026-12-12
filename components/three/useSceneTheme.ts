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
        bg: "#0e0e0d",
        fog: "#0e0e0d",
        corePrimary: "#f5f5f2",
        coreSecondary: "#4ade80",
        accentCyan: "#4ade80",
        accentIndigo: "#93938d",
        gridColor: "#2a2a27",
        lineColor: "#4ade80",
        nodeHealthy: "#4ade80",
        nodeAlert: "#ef4444",
        nodeHealing: "#f59e0b",
        globeCore: "#191918",
        globeLand: "#4ade80",
        globeAtmosphere: "#2a2a27",
        tubeSheath: "#93938d",
      }
    }

    return {
      isDark: false,
      bg: "#ffffff",
      fog: "#ffffff",
      corePrimary: "#161615",
      coreSecondary: "#15803d",
      accentCyan: "#15803d",
      accentIndigo: "#8a8a85",
      gridColor: "#ebebe7",
      lineColor: "#15803d",
      nodeHealthy: "#15803d",
      nodeAlert: "#dc2626",
      nodeHealing: "#d97706",
      globeCore: "#f5f5f2",
      globeLand: "#161615",
      globeAtmosphere: "#15803d",
      tubeSheath: "#8a8a85",
    }
  }, [isDark])
}
