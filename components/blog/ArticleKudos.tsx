"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { Heart } from "lucide-react"
import { useUiSound } from "@/components/SoundProvider"

const MAX_KUDOS = 16

export function ArticleKudos({ slug }: { slug: string }) {
  const { playKudos } = useUiSound()
  const shouldReduceMotion = useReducedMotion()
  const [count, setCount] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [burstKey, setBurstKey] = useState(0)

  const storageKey = `mg-kudos:${slug}`

  useEffect(() => {
    setMounted(true)
    try {
      const saved = Number(localStorage.getItem(storageKey) || "0")
      if (!Number.isNaN(saved) && saved > 0) {
        setCount(Math.min(MAX_KUDOS, saved))
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey])

  const handleClap = () => {
    const next = Math.min(MAX_KUDOS, count + 1)
    setCount(next)
    setBurstKey((k) => k + 1)
    playKudos(next)
    try {
      localStorage.setItem(storageKey, String(next))
    } catch {
      // Ignore storage errors
    }
  }

  const fillPct = mounted ? (count / MAX_KUDOS) * 100 : 0

  return (
    <div className="my-12 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card/75 backdrop-blur-xl p-6 shadow-sm">
      <div>
        <h3 className="font-bold text-base">Found this guide helpful?</h3>
        <p className="text-sm text-muted-foreground">
          {count >= MAX_KUDOS
            ? "Maximum kudos deployed! Thanks for reading."
            : "Tap to send kudos — up to 16 claps."}
        </p>
      </div>

      <div className="relative flex items-center gap-3">
        <AnimatePresence>
          {!shouldReduceMotion && burstKey > 0 && (
            <motion.div
              key={burstKey}
              initial={{ opacity: 1, scale: 0.6 }}
              animate={{ opacity: 0, scale: 1.85 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-rose-500/70"
            />
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={handleClap}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
          aria-label={`Give kudos (${count} of ${MAX_KUDOS})`}
          className="relative overflow-hidden inline-flex items-center gap-2.5 px-5 py-3 rounded-full border border-rose-500/40 bg-background font-mono text-sm font-bold shadow-md transition-colors hover:border-rose-500"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-rose-500/25 to-pink-500/15 transition-[height] duration-200"
            style={{ height: `${fillPct}%` }}
          />
          <Heart
            className={`relative z-10 h-5 w-5 transition-colors ${
              count > 0 ? "fill-rose-500 text-rose-500" : "text-rose-500"
            }`}
          />
          <span className="relative z-10">{mounted ? count : 0}</span>
        </motion.button>
      </div>
    </div>
  )
}
