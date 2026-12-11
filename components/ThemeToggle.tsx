"use client"

import { useEffect, useId, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { useTheme } from "next-themes"
import { useUiSound } from "@/components/SoundProvider"

interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const { playSwitchOn, playSwitchOff } = useUiSound()
  const shouldReduceMotion = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const maskId = useId()

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted ? resolvedTheme !== "light" : true

  const handleToggle = () => {
    const nextTheme = isDark ? "light" : "dark"
    if (nextTheme === "dark") {
      playSwitchOff()
    } else {
      playSwitchOn()
    }
    setTheme(nextTheme)
  }

  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 280, damping: 22 }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`relative inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <motion.svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ rotate: isDark ? 40 : 90 }}
        transition={transition}
        className="overflow-visible"
      >
        <mask id={maskId}>
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          <motion.circle
            cx="12"
            cy="4"
            r="9"
            fill="black"
            initial={false}
            animate={{
              x: isDark ? 0 : 12,
              y: isDark ? 0 : -4,
            }}
            transition={transition}
          />
        </mask>

        <motion.circle
          cx="12"
          cy="12"
          r="9"
          fill="currentColor"
          stroke="none"
          mask={`url(#${maskId})`}
          style={{ transformOrigin: "12px 12px" }}
          initial={false}
          animate={{ scale: isDark ? 1 : 0.56 }}
          transition={transition}
        />

        <motion.g
          stroke="currentColor"
          style={{ transformOrigin: "12px 12px" }}
          initial={false}
          animate={{
            opacity: isDark ? 0 : 1,
            scale: isDark ? 0.5 : 1,
          }}
          transition={transition}
        >
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </motion.g>
      </motion.svg>
    </button>
  )
}
