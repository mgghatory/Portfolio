"use client"

import { Volume2, VolumeX } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useUiSound } from "@/components/SoundProvider"

interface SoundToggleProps {
  className?: string
}

export function SoundToggle({ className = "" }: SoundToggleProps) {
  const { soundEnabled, mounted, toggleSound } = useUiSound()
  const shouldReduceMotion = useReducedMotion()

  const active = mounted ? soundEnabled : true

  return (
    <motion.button
      type="button"
      onClick={toggleSound}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
      aria-label={active ? "Mute UI sound effects" : "Enable UI sound effects"}
      title={active ? "Sound effects: On" : "Sound effects: Off"}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        active ? "text-foreground" : "text-muted-foreground"
      } ${className}`}
    >
      {active ? <Volume2 size={17} /> : <VolumeX size={17} />}
    </motion.button>
  )
}
