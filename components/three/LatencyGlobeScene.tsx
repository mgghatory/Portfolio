"use client"

import React, { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { OrbitControls, Line } from "@react-three/drei"
import { CLOUD_REGIONS, type CloudRegion } from "@/data/portfolio"
import { SceneCanvas } from "./SceneCanvas"
import { SpriteLabel } from "./SpriteLabel"
import { useSceneTheme } from "./useSceneTheme"
import { createFresnelMaterial } from "./shaders"

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  const x = -radius * Math.sin(phi) * Math.cos(theta)
  const y = radius * Math.cos(phi)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  return new THREE.Vector3(x, y, z)
}

/**
 * Coarse geographic land mask for recognizable dot-matrix continents without external textures.
 */
function isApproxLand(lat: number, lon: number): boolean {
  // Greenland
  if (lat >= 60 && lat <= 82 && lon >= -55 && lon <= -18) return true
  // North America
  if (lat >= 50 && lat <= 71 && lon >= -165 && lon <= -55) return true
  if (lat >= 28 && lat < 50 && lon >= -126 && lon <= -65) return true
  if (lat >= 14 && lat < 28 && lon >= -112 && lon <= -84) return true
  // South America
  if (lat >= -12 && lat <= 11 && lon >= -80 && lon <= -35) return true
  if (lat >= -35 && lat < -12 && lon >= -72 && lon <= -40) return true
  if (lat >= -55 && lat < -35 && lon >= -74 && lon <= -64) return true
  // Europe + UK
  if (lat >= 36 && lat <= 70 && lon >= -10 && lon <= 40) return true
  // Africa
  if (lat >= 5 && lat <= 36 && lon >= -17 && lon <= 50) return true
  if (lat >= -34 && lat < 5 && lon >= 10 && lon <= 42) return true
  // Middle East + Central/North Asia
  if (lat >= 14 && lat <= 42 && lon >= 35 && lon <= 65) return true
  if (lat >= 38 && lat <= 73 && lon >= 40 && lon <= 165) return true
  // South & East Asia
  if (lat >= 8 && lat <= 38 && lon >= 66 && lon <= 124) return true
  if (lat >= 30 && lat <= 45 && lon >= 125 && lon <= 145) return true
  if (lat >= -7 && lat <= 22 && lon >= 96 && lon <= 130) return true
  // Australia
  if (lat >= -39 && lat <= -11 && lon >= 113 && lon <= 154) return true
  return false
}

interface LatencyGlobeSceneProps {
  selectedRegionId: string | null
  onSelectRegion: (region: CloudRegion) => void
}

function LatencyGlobeInner({ selectedRegionId, onSelectRegion }: LatencyGlobeSceneProps) {
  const palette = useSceneTheme()
  const globeGroupRef = useRef<THREE.Group>(null)
  const landMeshRef = useRef<THREE.InstancedMesh>(null)
  const pulsesRef = useRef<THREE.InstancedMesh>(null)

  const radius = 2.05
  const origin = useMemo(() => CLOUD_REGIONS.find((r) => r.isOrigin)!, [])
  const targets = useMemo(() => CLOUD_REGIONS.filter((r) => !r.isOrigin), [])

  const { landPoints, regionPositions, arcs } = useMemo(() => {
    // Fibonacci sphere sampling filtered by geographic land mask
    const totalSamples = 2600
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    const land: THREE.Vector3[] = []

    for (let i = 0; i < totalSamples; i++) {
      const y = 1 - (i / (totalSamples - 1)) * 2
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      const lat = Math.asin(y) * (180 / Math.PI)
      const lon = ((Math.atan2(Math.sin(theta) * rAtY, Math.cos(theta) * rAtY) * 180) / Math.PI)

      if (isApproxLand(lat, lon)) {
        land.push(latLonToVec3(lat, lon, radius + 0.015))
      }
    }

    const posMap = new Map<string, THREE.Vector3>()
    CLOUD_REGIONS.forEach((reg) => {
      posMap.set(reg.id, latLonToVec3(reg.lat, reg.lon, radius + 0.04))
    })

    const originVec = posMap.get(origin.id)!
    const arcData = targets.map((reg, idx) => {
      const endVec = posMap.get(reg.id)!
      const mid = originVec.clone().add(endVec).multiplyScalar(0.5)
      const dist = originVec.distanceTo(endVec)
      mid.normalize().multiplyScalar(radius + 0.42 + dist * 0.22)
      const curve = new THREE.QuadraticBezierCurve3(originVec, mid, endVec)
      return {
        region: reg,
        curve,
        points: curve.getPoints(40).map((p) => [p.x, p.y, p.z] as [number, number, number]),
        speed: 0.35 + (idx % 3) * 0.08,
        offset: idx * 0.19,
      }
    })

    return { landPoints: land, regionPositions: posMap, arcs: arcData }
  }, [origin, targets])

  const atmosphereMaterial = useMemo(
    () =>
      createFresnelMaterial({
        baseColor: palette.globeCore,
        rimColor: palette.globeAtmosphere,
        opacity: palette.isDark ? 0.55 : 0.42,
        power: 3.1,
        side: THREE.BackSide,
      }),
    [palette.globeCore, palette.globeAtmosphere, palette.isDark],
  )

  useEffect(() => {
    return () => {
      atmosphereMaterial.dispose()
    }
  }, [atmosphereMaterial])

  // Populate static land dots once when points/mesh mount
  useEffect(() => {
    if (!landMeshRef.current) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < landPoints.length; i++) {
      dummy.position.copy(landPoints[i])
      dummy.lookAt(0, 0, 0)
      dummy.updateMatrix()
      landMeshRef.current.setMatrixAt(i, dummy.matrix)
    }
    landMeshRef.current.instanceMatrix.needsUpdate = true
  }, [landPoints])

  const pulseDummy = useMemo(() => new THREE.Object3D(), [])
  const pulsePos = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const elapsed = state.clock.elapsedTime
    atmosphereMaterial.uniforms.uTime.value = elapsed

    if (globeGroupRef.current && !selectedRegionId) {
      globeGroupRef.current.rotation.y += delta * 0.12
    }

    if (pulsesRef.current) {
      for (let i = 0; i < arcs.length; i++) {
        const arc = arcs[i]
        const t = (elapsed * arc.speed + arc.offset) % 1
        arc.curve.getPoint(t, pulsePos)
        pulseDummy.position.copy(pulsePos)
        const scale = selectedRegionId === arc.region.id ? 1.5 : 1.0
        pulseDummy.scale.setScalar(scale)
        pulseDummy.updateMatrix()
        pulsesRef.current.setMatrixAt(i, pulseDummy.matrix)
      }
      pulsesRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <>
      <ambientLight intensity={palette.isDark ? 0.7 : 1.0} />
      <directionalLight position={[5, 4, 5]} intensity={1.1} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.65}
      />

      {/* Initial tilt oriented toward EMEA / Giza */}
      <group ref={globeGroupRef} rotation={[0.35, -2.15, 0]}>
        {/* Inner Globe Core */}
        <mesh>
          <sphereGeometry args={[radius, 48, 48]} />
          <meshStandardMaterial
            color={palette.globeCore}
            roughness={0.8}
            metalness={0.15}
            transparent
            opacity={palette.isDark ? 0.92 : 0.88}
          />
        </mesh>

        {/* Subtle latitude/longitude wireframe */}
        <mesh>
          <sphereGeometry args={[radius + 0.005, 24, 16]} />
          <meshBasicMaterial
            color={palette.gridColor}
            wireframe
            transparent
            opacity={palette.isDark ? 0.22 : 0.25}
          />
        </mesh>

        {/* Fresnel Atmospheric Rim */}
        <mesh material={atmosphereMaterial}>
          <sphereGeometry args={[radius * 1.14, 48, 48]} />
        </mesh>

        {/* Dot-Matrix Continents */}
        <instancedMesh ref={landMeshRef} args={[undefined, undefined, landPoints.length]}>
          <circleGeometry args={[0.025, 6]} />
          <meshBasicMaterial
            color={palette.globeLand}
            transparent
            opacity={palette.isDark ? 0.78 : 0.68}
            side={THREE.DoubleSide}
          />
        </instancedMesh>

        {/* Great-Circle Latency Arcs */}
        {arcs.map((arc) => {
          const isSelected = selectedRegionId === arc.region.id
          return (
            <Line
              key={arc.region.id}
              points={arc.points}
              color={isSelected ? "#22d3ee" : palette.accentIndigo}
              lineWidth={isSelected ? 2.4 : 1.3}
              transparent
              opacity={isSelected ? 0.95 : 0.55}
            />
          )
        })}

        {/* Animated Latency Pulses */}
        <instancedMesh ref={pulsesRef} args={[undefined, undefined, arcs.length]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshBasicMaterial color={palette.isDark ? "#67e8f9" : "#2563eb"} />
        </instancedMesh>

        {/* Region Pins */}
        {CLOUD_REGIONS.map((reg) => {
          const pos = regionPositions.get(reg.id)!
          const isSelected = selectedRegionId === reg.id
          const pinColor = reg.isOrigin ? "#3b82f6" : isSelected ? "#22d3ee" : "#10b981"

          return (
            <group key={reg.id} position={[pos.x, pos.y, pos.z]}>
              <mesh
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectRegion(reg)
                }}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  document.body.style.cursor = "pointer"
                }}
                onPointerOut={() => {
                  document.body.style.cursor = "auto"
                }}
              >
                <sphereGeometry args={[reg.isOrigin || isSelected ? 0.075 : 0.055, 14, 14]} />
                <meshBasicMaterial color={pinColor} />
              </mesh>

              {(reg.isOrigin || isSelected) && (
                <SpriteLabel
                  text={reg.name}
                  subtext={!reg.isOrigin ? `${reg.latencyMs}ms` : undefined}
                  position={[0, 0.24, 0]}
                  active
                  isDark={palette.isDark}
                  scale={0.28}
                />
              )}
            </group>
          )
        })}
      </group>
    </>
  )
}

function LatencyGlobeFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
      <div className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-2">
        Origin: Giza, EG (eg-central-1)
      </div>
      <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
        {CLOUD_REGIONS.filter((r) => !r.isOrigin).map((reg) => (
          <div
            key={reg.id}
            className="flex items-center justify-between rounded-lg border border-border/60 bg-background/60 px-3 py-1.5 text-xs font-mono"
          >
            <span>{reg.region}</span>
            <span className="text-emerald-500">{reg.latencyMs}ms</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function LatencyGlobeScene({ selectedRegionId, onSelectRegion }: LatencyGlobeSceneProps) {
  return (
    <SceneCanvas
      camera={{ position: [0, 0.2, 5.7], fov: 44 }}
      fallback={<LatencyGlobeFallback />}
      className="h-[270px] sm:h-[360px] w-full cursor-grab active:cursor-grabbing"
      ariaLabel="Interactive 3D Global Cloud Latency Globe"
      srDescription={`3D dot-matrix Earth globe showing latency routes from Giza, Egypt (eg-central-1) to ${CLOUD_REGIONS.filter((r) => !r.isOrigin).map((r) => `${r.name} ${r.region} at ${r.latencyMs}ms`).join(", ")}.`}
    >
      <LatencyGlobeInner selectedRegionId={selectedRegionId} onSelectRegion={onSelectRegion} />
    </SceneCanvas>
  )
}
