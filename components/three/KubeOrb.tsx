"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { cn } from "@/lib/utils"

export type KubeOrbMode = "chrome" | "gitops" | "iac" | "pager"

export interface KubeOrbProps {
  size?: number
  mode?: KubeOrbMode
  onClick?: () => void
  ariaLabel?: string
  className?: string
}

const MODE_COLORS: Record<KubeOrbMode, THREE.Color> = {
  chrome: new THREE.Color("#DCE3EC"),
  gitops: new THREE.Color("#4ADE80"),
  iac: new THREE.Color("#38BDF8"),
  pager: new THREE.Color("#F59E0B"),
}

const ORB_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 pos = position;
    float ripple = sin(pos.x * 3.8 + uTime * 1.9) * cos(pos.y * 3.4 - uTime * 1.4) * 0.045;
    pos += normal * ripple;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`

const ORB_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

    // Liquid chrome horizon reflection band + subtle iridescent spectral sheen
    float horizon = smoothstep(-0.35, 0.65, N.y + 0.18 * sin(N.x * 4.0 + uTime));
    vec3 darkSteel = vec3(0.11, 0.12, 0.14);
    vec3 brightChrome = vec3(0.94, 0.96, 1.0);
    vec3 base = mix(darkSteel, brightChrome, horizon);

    // Subtle specular lobe
    vec3 L = normalize(vec3(-0.5, 0.85, 0.75));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 36.0);

    vec3 iris = 0.5 + 0.5 * cos(uTime * 1.2 + N.xyx * 3.2 + vec3(0.0, 2.1, 4.2));
    vec3 color = base + spec * 0.85 + fresnel * mix(iris, uAccent, 0.68) * 0.92;

    gl_FragColor = vec4(color, 1.0);
  }
`

export function KubeOrb({
  size = 52,
  mode = "chrome",
  onClick,
  ariaLabel = "Interactive 3D Liquid Chrome DevOps Orb",
  className,
}: KubeOrbProps) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const targetColorRef = useRef(MODE_COLORS[mode].clone())
  const modeRef = useRef<KubeOrbMode>(mode)
  const tiltRef = useRef({ x: 0, y: 0 })
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    targetColorRef.current.copy(MODE_COLORS[mode])
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true)
      return
    }

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      })
    } catch {
      setFallback(true)
      return
    }

    setFallback(false)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(size, size, false)
    renderer.setClearColor(0x000000, 0)

    const canvas = renderer.domElement
    canvas.style.width = "100%"
    canvas.style.height = "100%"
    canvas.style.display = "block"
    host.innerHTML = ""
    host.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20)
    camera.position.z = 3.2

    const sphereGeo = new THREE.SphereGeometry(0.68, 36, 36)
    const accentUniform = targetColorRef.current.clone()
    const sphereMat = new THREE.ShaderMaterial({
      vertexShader: ORB_VERTEX,
      fragmentShader: ORB_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uAccent: { value: accentUniform },
      },
    })
    const orbMesh = new THREE.Mesh(sphereGeo, sphereMat)
    scene.add(orbMesh)

    // Mode 1: Chrome — orbiting hex ring
    const chromeGroup = new THREE.Group()
    const hexRingGeo = new THREE.TorusGeometry(0.98, 0.04, 12, 6)
    const hexRingMat = new THREE.MeshBasicMaterial({
      color: accentUniform,
      transparent: true,
      opacity: 0.72,
    })
    const hexRingMesh = new THREE.Mesh(hexRingGeo, hexRingMat)
    hexRingMesh.rotation.x = 1.15
    hexRingMesh.rotation.y = 0.35
    chromeGroup.add(hexRingMesh)
    scene.add(chromeGroup)

    // Mode 2: GitOps — 6-spoke Kubernetes helm wheel
    const gitopsGroup = new THREE.Group()
    const helmRimGeo = new THREE.TorusGeometry(0.92, 0.052, 12, 28)
    const helmMat = new THREE.MeshBasicMaterial({
      color: MODE_COLORS.gitops,
      transparent: true,
      opacity: 0.85,
    })
    const helmRim = new THREE.Mesh(helmRimGeo, helmMat)
    gitopsGroup.add(helmRim)

    const spokeGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.96, 8)
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(spokeGeo, helmMat)
      const angle = (i / 6) * Math.PI
      spoke.rotation.z = angle
      gitopsGroup.add(spoke)
    }
    gitopsGroup.rotation.x = 0.55
    scene.add(gitopsGroup)

    // Mode 3: IaC — wireframe Octahedron blueprint cage
    const iacGroup = new THREE.Group()
    const octaBase = new THREE.OctahedronGeometry(1.06, 0)
    const octaEdgesGeo = new THREE.EdgesGeometry(octaBase)
    const octaEdgesMat = new THREE.LineBasicMaterial({
      color: MODE_COLORS.iac,
      transparent: true,
      opacity: 0.85,
    })
    const octaWireframe = new THREE.LineSegments(octaEdgesGeo, octaEdgesMat)
    iacGroup.add(octaWireframe)
    scene.add(iacGroup)

    // Mode 4: Pager — pulsing dual radar beacon rings
    const pagerGroup = new THREE.Group()
    const pulseGeo = new THREE.RingGeometry(0.84, 0.93, 32)
    const pulseMatA = new THREE.MeshBasicMaterial({
      color: MODE_COLORS.pager,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    })
    const pulseMatB = new THREE.MeshBasicMaterial({
      color: MODE_COLORS.pager,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    })
    const pulseRingA = new THREE.Mesh(pulseGeo, pulseMatA)
    const pulseRingB = new THREE.Mesh(pulseGeo, pulseMatB)
    pagerGroup.add(pulseRingA, pulseRingB)
    scene.add(pagerGroup)

    let visible = true
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    observer.observe(host)

    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick)
      if (!visible) return

      const t = (now - start) / 1000
      const activeMode = modeRef.current

      sphereMat.uniforms.uTime.value = t
      accentUniform.lerp(targetColorRef.current, 0.09)
      hexRingMat.color.copy(accentUniform)

      orbMesh.rotation.y = t * 0.4 + tiltRef.current.x * 0.65
      orbMesh.rotation.x = tiltRef.current.y * 0.45

      chromeGroup.visible = activeMode === "chrome"
      gitopsGroup.visible = activeMode === "gitops"
      iacGroup.visible = activeMode === "iac"
      pagerGroup.visible = activeMode === "pager"

      if (chromeGroup.visible) {
        hexRingMesh.rotation.z = -t * 0.75
        hexRingMesh.rotation.x = 1.15 + tiltRef.current.y * 0.35
        hexRingMesh.rotation.y = 0.35 + tiltRef.current.x * 0.45
      } else if (gitopsGroup.visible) {
        gitopsGroup.rotation.z = t * 0.85
        gitopsGroup.rotation.x = 0.55 + tiltRef.current.y * 0.35
        gitopsGroup.rotation.y = tiltRef.current.x * 0.45
      } else if (iacGroup.visible) {
        octaWireframe.rotation.y = t * 0.65 + tiltRef.current.x * 0.5
        octaWireframe.rotation.x = t * 0.35 + tiltRef.current.y * 0.5
      } else if (pagerGroup.visible) {
        const phaseA = (t * 0.85) % 1
        const phaseB = (t * 0.85 + 0.5) % 1
        const scaleA = 0.78 + phaseA * 0.42
        const scaleB = 0.78 + phaseB * 0.42
        pulseRingA.scale.set(scaleA, scaleA, 1)
        pulseRingB.scale.set(scaleB, scaleB, 1)
        pulseMatA.opacity = (1 - phaseA) * 0.85
        pulseMatB.opacity = (1 - phaseB) * 0.85
      }

      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      scene.remove(orbMesh, chromeGroup, gitopsGroup, iacGroup, pagerGroup)
      sphereGeo.dispose()
      sphereMat.dispose()
      hexRingGeo.dispose()
      hexRingMat.dispose()
      helmRimGeo.dispose()
      spokeGeo.dispose()
      helmMat.dispose()
      octaBase.dispose()
      octaEdgesGeo.dispose()
      octaEdgesMat.dispose()
      pulseGeo.dispose()
      pulseMatA.dispose()
      pulseMatB.dispose()
      renderer.dispose()
      if (canvas.parentNode === host) {
        host.removeChild(canvas)
      }
    }
  }, [size])

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    tiltRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    tiltRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
  }

  const handlePointerLeave = () => {
    tiltRef.current.x = 0
    tiltRef.current.y = 0
  }

  const content = (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center shrink-0"
    >
      {fallback ? (
        <span
          aria-hidden="true"
          className="relative h-full w-full rounded-full overflow-hidden border border-black/15 dark:border-white/25 shadow-sm flex items-center justify-center"
        >
          <span className="liquid-metal-ring opacity-90" />
          <span className="relative z-10 font-mono text-[10px] font-bold text-foreground">
            MG
          </span>
        </span>
      ) : (
        <div ref={hostRef} className="w-full h-full" />
      )}
    </div>
  )

  if (!onClick) {
    return (
      <div
        aria-label={ariaLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn("inline-flex items-center justify-center shrink-0", className)}
      >
        {content}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center shrink-0 rounded-full transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ring)] focus-visible:outline-offset-2",
        className,
      )}
    >
      {content}
    </button>
  )
}
