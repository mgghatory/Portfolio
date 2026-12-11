"use client"

import React, { Component, Suspense, useEffect, useId, useRef, useState, type ReactNode } from "react"
import { Canvas } from "@react-three/fiber"
import { PerformanceMonitor } from "@react-three/drei"
import { EffectComposer, Bloom } from "@react-three/postprocessing"
import { useReducedMotion } from "motion/react"
import { useVisibilityPause } from "./useVisibilityPause"

interface WebGLErrorBoundaryProps {
  fallback: ReactNode
  children: ReactNode
}

interface WebGLErrorBoundaryState {
  hasError: boolean
}

class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  state: WebGLErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false
  try {
    const canvas = document.createElement("canvas")
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl")),
    )
  } catch {
    return false
  }
}

export interface SceneCanvasProps {
  children: ReactNode
  fallback: ReactNode
  className?: string
  camera?: { position: [number, number, number]; fov?: number; near?: number; far?: number }
  aboveTheFold?: boolean
  enableBloom?: boolean
  bloomIntensity?: number
  ariaLabel?: string
  srDescription?: ReactNode
}

export function SceneCanvas({
  children,
  fallback,
  className = "",
  camera = { position: [0, 0, 8], fov: 45 },
  aboveTheFold = false,
  enableBloom = false,
  bloomIntensity = 0.45,
  ariaLabel = "Interactive 3D visualization",
  srDescription,
}: SceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const descId = useId()
  const shouldReduceMotion = useReducedMotion()
  const [webglReady, setWebglReady] = useState<boolean | null>(null)
  const [perfTier, setPerfTier] = useState<"high" | "low">("high")
  const [isSmallScreen, setIsSmallScreen] = useState(false)
  const { isVisible } = useVisibilityPause(containerRef, { aboveTheFold })

  useEffect(() => {
    setWebglReady(detectWebGLSupport())
    const checkSize = () => setIsSmallScreen(window.innerWidth < 768)
    checkSize()
    window.addEventListener("resize", checkSize)
    return () => window.removeEventListener("resize", checkSize)
  }, [])

  const showFallback = shouldReduceMotion || webglReady === false
  const hasExplicitPosition = /\b(absolute|fixed|sticky)\b/.test(className)

  return (
    <div
      ref={containerRef}
      className={`${aboveTheFold ? "" : "deferred-canvas-stage"} ${hasExplicitPosition ? "" : "relative"} overflow-hidden ${className}`}
      role="region"
      aria-label={ariaLabel}
      aria-describedby={srDescription ? descId : undefined}
    >
      {srDescription && (
        <div id={descId} className="visually-hidden">
          {srDescription}
        </div>
      )}
      {webglReady === null || showFallback ? (
        fallback
      ) : (
        <WebGLErrorBoundary fallback={fallback}>
          <Canvas
            frameloop={isVisible ? "always" : "never"}
            dpr={perfTier === "high" && !isSmallScreen ? [1, 1.75] : [0.85, 1.15]}
            camera={camera}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              stencil: false,
            }}
            className="h-full w-full block"
          >
            <PerformanceMonitor
              onDecline={() => setPerfTier("low")}
              onIncline={() => setPerfTier("high")}
            />
            <Suspense fallback={null}>
              {children}
              {enableBloom && perfTier === "high" && !isSmallScreen && (
                <EffectComposer multisampling={0}>
                  <Bloom
                    intensity={bloomIntensity}
                    luminanceThreshold={0.75}
                    luminanceSmoothing={0.25}
                    mipmapBlur
                  />
                </EffectComposer>
              )}
            </Suspense>
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  )
}
