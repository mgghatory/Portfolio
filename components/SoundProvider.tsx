"use client"

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"

interface SoundContextValue {
  soundEnabled: boolean
  mounted: boolean
  toggleSound: () => void
  setSoundEnabled: (enabled: boolean) => void
  playClick: () => void
  playSwitchOn: () => void
  playSwitchOff: () => void
  playTick: () => void
  playDialDetent: () => void
  playGlassTap: () => void
  playChaosAlert: () => void
  playHealChime: () => void
  playKudos: (step?: number) => void
}

const NOOP = () => {}

const SoundContext = createContext<SoundContextValue>({
  soundEnabled: true,
  mounted: false,
  toggleSound: NOOP,
  setSoundEnabled: NOOP,
  playClick: NOOP,
  playSwitchOn: NOOP,
  playSwitchOff: NOOP,
  playTick: NOOP,
  playDialDetent: NOOP,
  playGlassTap: NOOP,
  playChaosAlert: NOOP,
  playHealChime: NOOP,
  playKudos: NOOP,
})

const STORAGE_KEY = "mg-sound-enabled"

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabledState] = useState(true)
  const [mounted, setMounted] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    setMounted(true)
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === "false") setSoundEnabledState(false)
    } catch {
      // Ignore storage failures
    }
  }, [])

  const getContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null
    try {
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx) return null
        ctxRef.current = new AudioCtx()
      }
      if (ctxRef.current.state === "suspended") {
        void ctxRef.current.resume()
      }
      return ctxRef.current
    } catch {
      return null
    }
  }, [])

  const playTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      durationSec: number,
      type: OscillatorType = "sine",
      peakGain = 0.055,
      delaySec = 0,
    ) => {
      if (!soundEnabled) return
      const ctx = getContext()
      if (!ctx) return

      try {
        const startTime = ctx.currentTime + delaySec
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = type
        osc.frequency.setValueAtTime(freqStart, startTime)
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + durationSec)
        }

        gain.gain.setValueAtTime(0.0001, startTime)
        gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.006)
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec)

        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(startTime)
        osc.stop(startTime + durationSec + 0.01)
      } catch {
        // Ignore audio scheduling failures
      }
    },
    [soundEnabled, getContext],
  )

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled)
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled))
    } catch {
      // Ignore storage failures
    }
  }, [])

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev
      try {
        localStorage.setItem(STORAGE_KEY, String(next))
      } catch {
        // Ignore storage failures
      }
      if (next) {
        // Play confirmation tone directly using context
        const ctx = getContext()
        if (ctx) {
          try {
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = "triangle"
            osc.frequency.setValueAtTime(520, ctx.currentTime)
            osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.07)
            gain.gain.setValueAtTime(0.0001, ctx.currentTime)
            gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.01)
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08)
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.09)
          } catch {
            // Ignore
          }
        }
      }
      return next
    })
  }, [getContext])

  const playClick = useCallback(() => {
    playTone(320, 140, 0.038, "triangle", 0.05)
  }, [playTone])

  const playSwitchOn = useCallback(() => {
    playTone(440, 680, 0.065, "sine", 0.045)
  }, [playTone])

  const playSwitchOff = useCallback(() => {
    playTone(620, 380, 0.065, "sine", 0.045)
  }, [playTone])

  const playTick = useCallback(() => {
    playTone(880, 620, 0.02, "square", 0.018)
  }, [playTone])

  const playDialDetent = useCallback(() => {
    playTone(980, 440, 0.014, "triangle", 0.022)
  }, [playTone])

  const playGlassTap = useCallback(() => {
    playTone(520, 760, 0.03, "sine", 0.026)
  }, [playTone])

  const playChaosAlert = useCallback(() => {
    playTone(220, 150, 0.14, "sawtooth", 0.032, 0)
    playTone(190, 130, 0.14, "sawtooth", 0.032, 0.16)
  }, [playTone])

  const playHealChime = useCallback(() => {
    playTone(523.25, 523.25, 0.14, "sine", 0.045, 0)
    playTone(659.25, 659.25, 0.14, "sine", 0.045, 0.07)
    playTone(783.99, 783.99, 0.2, "sine", 0.05, 0.14)
  }, [playTone])

  const playKudos = useCallback(
    (step = 1) => {
      const base = 420 + Math.min(step, 16) * 28
      playTone(base, base * 1.25, 0.075, "sine", 0.05)
    },
    [playTone],
  )

  return (
    <SoundContext.Provider
      value={{
        soundEnabled,
        mounted,
        toggleSound,
        setSoundEnabled,
        playClick,
        playSwitchOn,
        playSwitchOff,
        playTick,
        playDialDetent,
        playGlassTap,
        playChaosAlert,
        playHealChime,
        playKudos,
      }}
    >
      {children}
    </SoundContext.Provider>
  )
}

export function useUiSound() {
  return useContext(SoundContext)
}
