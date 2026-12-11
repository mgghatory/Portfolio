"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { Terminal, CheckCircle2 } from "lucide-react"

const BOOT_LINES = [
  "Initializing kube-apiserver...",
  "Mounting ArgoCD GitOps manifests...",
  "Starting WebGL cluster telemetry...",
  "System ready.",
]

export default function Preloader() {
  const shouldReduceMotion = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [lineCount, setLineCount] = useState(0)
  const [progress, setProgress] = useState(0)

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem("mg-booted", "1")
    } catch {
      // Ignore storage failures
    }
    setVisible(false)
  }, [])

  useEffect(() => {
    if (shouldReduceMotion) return
    try {
      if (sessionStorage.getItem("mg-booted") === "1") return
    } catch {
      return
    }

    setVisible(true)
    const start = performance.now()
    const totalDuration = 720

    const lineTimer = window.setInterval(() => {
      setLineCount((prev) => (prev < BOOT_LINES.length ? prev + 1 : prev))
    }, 145)

    let rafId = 0
    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / totalDuration) * 100)
      setProgress(pct)
      if (pct < 100) {
        rafId = requestAnimationFrame(tick)
      } else {
        window.setTimeout(dismiss, 140)
      }
    }
    rafId = requestAnimationFrame(tick)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss()
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.clearInterval(lineTimer)
      cancelAnimationFrame(rafId)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [shouldReduceMotion, dismiss])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          onClick={dismiss}
          role="status"
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[100] bg-[#090d16]/95 text-indigo-400 font-mono flex flex-col items-center justify-center p-4 backdrop-blur-xl cursor-pointer"
        >
          <div className="w-full max-w-lg bg-[#0f1624]/95 border border-indigo-500/30 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#131c2e] border-b border-indigo-500/20">
              <div className="flex items-center gap-2 text-indigo-300">
                <Terminal size={15} />
                <span className="text-xs tracking-wider">ROOT@MG-CLUSTER:~/PORTFOLIO</span>
              </div>
              <span className="text-[11px] text-[#94a3b8]">Click or Esc to skip</span>
            </div>

            <div className="p-5 space-y-2 min-h-[124px]">
              {BOOT_LINES.slice(0, lineCount).map((line, index) => (
                <motion.div
                  key={line}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-xs sm:text-sm"
                >
                  <span className="text-blue-400">➜</span>
                  <span className="text-[#f1f5f9]">{line}</span>
                  {index === BOOT_LINES.length - 1 && (
                    <CheckCircle2 size={14} className="text-emerald-400 ml-1" />
                  )}
                </motion.div>
              ))}
            </div>

            <div className="px-5 pb-5">
              <div className="flex justify-between text-[11px] uppercase mb-1.5 text-indigo-300/80">
                <span>Cluster Boot</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1 w-full bg-[#1e293b] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-sky-400 transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
