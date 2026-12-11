"use client"

import React, { useEffect, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

interface SparkleSpec {
  id: string
  createdAt: number
  color: string
  size: number
  top: string
  left: string
}

const SPARKLE_COLORS = ["#22d3ee", "#38bdf8", "#818cf8", "#fbbf24"]

function generateSparkle(index: number): SparkleSpec {
  return {
    id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
    size: Math.floor(Math.random() * 9) + 11,
    top: `${Math.floor(Math.random() * 82) - 8}%`,
    left: `${Math.floor(Math.random() * 96)}%`,
  }
}

export function Sparkles({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  const shouldReduceMotion = useReducedMotion()
  const [sparkles, setSparkles] = useState<SparkleSpec[]>([])

  useEffect(() => {
    if (shouldReduceMotion) {
      setSparkles([])
      return
    }

    setSparkles([generateSparkle(0), generateSparkle(1), generateSparkle(2)])

    const interval = window.setInterval(() => {
      const now = Date.now()
      const next = generateSparkle(Math.floor(Math.random() * 100))
      setSparkles((prev) => [...prev.filter((s) => now - s.createdAt < 950), next].slice(-4))
    }, 520)

    return () => window.clearInterval(interval)
  }, [shouldReduceMotion])

  return (
    <span className={`relative inline-block ${className}`}>
      {!shouldReduceMotion &&
        sparkles.map((sparkle) => (
          <motion.span
            key={sparkle.id}
            aria-hidden="true"
            initial={{ scale: 0, rotate: 0, opacity: 0 }}
            animate={{ scale: [0, 1, 0], rotate: [0, 90, 180], opacity: [0, 1, 0] }}
            transition={{ duration: 0.85, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: sparkle.top,
              left: sparkle.left,
              pointerEvents: "none",
              zIndex: 20,
            }}
          >
            <svg width={sparkle.size} height={sparkle.size} viewBox="0 0 68 68" fill="none">
              <path
                d="M26.5 25.5C19.0043 33.3697 0 34 0 34C0 34 19.1013 35.3684 26.5 43.5C33.234 50.901 34 68 34 68C34 68 36.9884 50.7065 44.5 43.5C51.6431 36.647 68 34 68 34C68 34 51.6947 32.0939 44.5 25.5C36.5605 18.2235 34 0 34 0C34 0 33.6591 17.9837 26.5 25.5Z"
                fill={sparkle.color}
              />
            </svg>
          </motion.span>
        ))}
      <span className="relative z-10">{children}</span>
    </span>
  )
}
