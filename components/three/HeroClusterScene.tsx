"use client"

import React, { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame, useThree } from "@react-three/fiber"
import { easing } from "maath"
import { SceneCanvas } from "./SceneCanvas"
import { useSceneTheme } from "./useSceneTheme"
import { createFresnelMaterial } from "./shaders"

interface PodMeta {
  basePos: THREE.Vector3
  speed: number
  phase: number
  scale: number
}

function HeroClusterInner() {
  const palette = useSceneTheme()
  const clusterGroupRef = useRef<THREE.Group>(null)
  const coreMeshRef = useRef<THREE.Mesh>(null)
  const cageMeshRef = useRef<THREE.Mesh>(null)
  const ring1Ref = useRef<THREE.Mesh>(null)
  const ring2Ref = useRef<THREE.Mesh>(null)
  const podsRef = useRef<THREE.InstancedMesh>(null)
  const packetsRef = useRef<THREE.InstancedMesh>(null)

  const { pointer } = useThree()

  const coreMaterial = useMemo(
    () =>
      createFresnelMaterial({
        baseColor: palette.coreSecondary,
        rimColor: palette.corePrimary,
        opacity: palette.isDark ? 0.85 : 0.72,
        power: 2.3,
      }),
    [palette.corePrimary, palette.coreSecondary, palette.isDark],
  )

  useEffect(() => {
    return () => {
      coreMaterial.dispose()
    }
  }, [coreMaterial])

  const { pods, linePositions, packetRoutes } = useMemo(() => {
    const count = 64
    const podList: PodMeta[] = []
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      const shell = i % 3 === 0 ? 2.4 : i % 3 === 1 ? 3.25 : 4.05
      const jitter = ((i * 37) % 10) * 0.045
      const radius = shell + jitter

      podList.push({
        basePos: new THREE.Vector3(
          Math.cos(theta) * rAtY * radius,
          y * radius * 0.72,
          Math.sin(theta) * rAtY * radius,
        ),
        speed: 0.45 + ((i * 13) % 7) * 0.1,
        phase: (i * 0.618) % (Math.PI * 2),
        scale: 0.75 + ((i * 19) % 5) * 0.14,
      })
    }

    // Build static network filament segments connecting nearby pods and select pods to origin
    const segments: number[] = []
    for (let i = 0; i < count; i++) {
      if (i % 4 === 0) {
        segments.push(0, 0, 0, podList[i].basePos.x, podList[i].basePos.y, podList[i].basePos.z)
      }
      for (let j = i + 1; j < count; j++) {
        const dist = podList[i].basePos.distanceTo(podList[j].basePos)
        if (dist < 1.95) {
          segments.push(
            podList[i].basePos.x,
            podList[i].basePos.y,
            podList[i].basePos.z,
            podList[j].basePos.x,
            podList[j].basePos.y,
            podList[j].basePos.z,
          )
        }
      }
    }

    // 18 data packet routes between pods and the control plane core
    const routes = Array.from({ length: 18 }, (_, i) => ({
      target: podList[(i * 3 + 2) % count].basePos,
      speed: 0.28 + (i % 5) * 0.07,
      offset: i / 18,
      outbound: i % 2 === 0,
    }))

    return {
      pods: podList,
      linePositions: new Float32Array(segments),
      packetRoutes: routes,
    }
  }, [])

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3))
    return geo
  }, [linePositions])

  useEffect(() => {
    return () => {
      lineGeometry.dispose()
    }
  }, [lineGeometry])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tempVec = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const elapsed = state.clock.elapsedTime
    coreMaterial.uniforms.uTime.value = elapsed

    // Scroll-coupled subtle vertical offset
    const scrollProgress =
      typeof window !== "undefined" ? Math.min(1, window.scrollY / Math.max(1, window.innerHeight)) : 0

    // Mouse parallax + scroll dolly
    const targetX = pointer.x * 0.85
    const targetY = pointer.y * 0.45 - scrollProgress * 0.9
    const targetZ = 8.4 - scrollProgress * 1.4
    easing.damp3(state.camera.position, [targetX, targetY, targetZ], 0.32, delta)
    state.camera.lookAt(0, -scrollProgress * 0.3, 0)

    if (clusterGroupRef.current) {
      clusterGroupRef.current.rotation.y += delta * 0.09
    }
    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y -= delta * 0.25
      coreMeshRef.current.rotation.x = Math.sin(elapsed * 0.4) * 0.15
    }
    if (cageMeshRef.current) {
      cageMeshRef.current.rotation.y += delta * 0.16
      cageMeshRef.current.rotation.z += delta * 0.08
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.22
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.15
    }

    // Animate instanced pods
    if (podsRef.current) {
      for (let i = 0; i < pods.length; i++) {
        const p = pods[i]
        const bob = Math.sin(elapsed * p.speed + p.phase) * 0.08
        dummy.position.set(p.basePos.x, p.basePos.y + bob, p.basePos.z)
        dummy.rotation.set(elapsed * 0.35 + p.phase, elapsed * 0.25, 0)
        dummy.scale.setScalar(p.scale)
        dummy.updateMatrix()
        podsRef.current.setMatrixAt(i, dummy.matrix)
      }
      podsRef.current.instanceMatrix.needsUpdate = true
    }

    // Animate traveling data packets
    if (packetsRef.current) {
      for (let i = 0; i < packetRoutes.length; i++) {
        const r = packetRoutes[i]
        const t = (elapsed * r.speed + r.offset) % 1
        const alpha = r.outbound ? t : 1 - t
        tempVec.copy(r.target).multiplyScalar(alpha)
        dummy.position.copy(tempVec)
        const pulse = 0.7 + Math.sin(t * Math.PI) * 0.7
        dummy.scale.setScalar(pulse)
        dummy.updateMatrix()
        packetsRef.current.setMatrixAt(i, dummy.matrix)
      }
      packetsRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <>
      <fog attach="fog" args={[palette.fog, 7, 19]} />
      <ambientLight intensity={palette.isDark ? 0.55 : 0.9} />
      <directionalLight position={[5, 6, 5]} intensity={palette.isDark ? 1.4 : 1.1} color={palette.corePrimary} />
      <pointLight position={[-4, -3, 3]} intensity={palette.isDark ? 1.6 : 0.8} color={palette.coreSecondary} />

      <group ref={clusterGroupRef}>
        {/* Control Plane Core */}
        <mesh ref={coreMeshRef} material={coreMaterial}>
          <icosahedronGeometry args={[1.08, 1]} />
        </mesh>

        {/* Outer Wireframe Cage */}
        <mesh ref={cageMeshRef}>
          <icosahedronGeometry args={[1.45, 1]} />
          <meshBasicMaterial
            color={palette.corePrimary}
            wireframe
            transparent
            opacity={palette.isDark ? 0.32 : 0.28}
          />
        </mesh>

        {/* Orbital Telemetry Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI * 0.36, 0.25, 0]}>
          <torusGeometry args={[2.15, 0.012, 12, 96]} />
          <meshBasicMaterial color={palette.accentCyan} transparent opacity={palette.isDark ? 0.45 : 0.35} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-Math.PI * 0.28, -0.35, 0.4]}>
          <torusGeometry args={[2.85, 0.009, 12, 96]} />
          <meshBasicMaterial color={palette.accentIndigo} transparent opacity={palette.isDark ? 0.35 : 0.25} />
        </mesh>

        {/* Instanced Microservice Pods */}
        <instancedMesh ref={podsRef} args={[undefined, undefined, pods.length]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial
            color={palette.corePrimary}
            emissive={palette.coreSecondary}
            emissiveIntensity={palette.isDark ? 0.75 : 0.25}
            metalness={0.45}
            roughness={0.25}
          />
        </instancedMesh>

        {/* Network Filaments */}
        <lineSegments geometry={lineGeometry}>
          <lineBasicMaterial
            color={palette.lineColor}
            transparent
            opacity={palette.isDark ? 0.18 : 0.16}
            depthWrite={false}
          />
        </lineSegments>

        {/* Data Packets */}
        <instancedMesh ref={packetsRef} args={[undefined, undefined, packetRoutes.length]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color={palette.isDark ? "#67e8f9" : "#2563eb"} />
        </instancedMesh>
      </group>

      {/* Architectural Grid Plane */}
      <gridHelper
        args={[28, 28, palette.corePrimary, palette.gridColor]}
        position={[0, -3.4, 0]}
        rotation={[0, Math.PI * 0.25, 0]}
      />
    </>
  )
}

function HeroFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -top-24 left-1/4 h-[460px] w-[460px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-[120px]" />
      <div className="absolute -bottom-24 right-1/4 h-[520px] w-[520px] rounded-full bg-stone-400/10 dark:bg-stone-500/10 blur-[130px]" />
      <div
        className="absolute inset-0 opacity-[0.06] dark:opacity-[0.08]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />
    </div>
  )
}

export function HeroClusterScene() {
  return (
    <SceneCanvas
      aboveTheFold
      enableBloom
      bloomIntensity={0.35}
      camera={{ position: [0, 0, 8.4], fov: 45 }}
      fallback={<HeroFallback />}
      className="absolute inset-0 z-0 h-full w-full pointer-events-none"
      ariaLabel="Interactive 3D Kubernetes Cluster Core"
      srDescription="Interactive 3D visualization of a central Kubernetes control-plane core surrounded by 64 orbiting microservice pods and live data packet flows."
    >
      <HeroClusterInner />
    </SceneCanvas>
  )
}
