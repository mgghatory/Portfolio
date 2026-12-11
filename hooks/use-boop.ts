"use client"

import { useCallback, useEffect, useState } from "react"
import { useReducedMotion } from "motion/react"

export interface BoopConfig {
  x?: number
  y?: number
  rotation?: number
  scale?: number
  timing?: number
}

export function useBoop({
  x = 0,
  y = 0,
  rotation = 0,
  scale = 1,
  timing = 150,
}: BoopConfig = {}) {
  const [isBooped, setIsBooped] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (!isBooped) return
    const id = window.setTimeout(() => {
      setIsBooped(false)
    }, timing)
    return () => window.clearTimeout(id)
  }, [isBooped, timing])

  const trigger = useCallback(() => {
    if (!shouldReduceMotion) {
      setIsBooped(true)
    }
  }, [shouldReduceMotion])

  const animate = shouldReduceMotion || !isBooped
    ? { x: 0, y: 0, rotate: 0, scale: 1 }
    : { x, y, rotate: rotation, scale }

  return { animate, trigger }
}
