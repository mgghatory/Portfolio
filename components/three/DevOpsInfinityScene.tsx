"use client"

import React, { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { easing } from "maath"
import { DEVOPS_STAGES, type DevOpsStage } from "@/data/portfolio"
import { SceneCanvas } from "./SceneCanvas"
import { SpriteLabel } from "./SpriteLabel"
import { useSceneTheme } from "./useSceneTheme"
import { createFlowBeamMaterial } from "./shaders"

class LemniscateCurve extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super()
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const u = t * Math.PI * 2
    const x = -3.2 * Math.sin(u)
    const y = 1.45 * Math.sin(2 * u)
    const z = 0.45 * Math.cos(u)
    return optionalTarget.set(x, y, z)
  }
}

interface DevOpsInfinitySceneProps {
  activeStageId: string | null
  onSelectStage: (id: string | null) => void
}

function StageNode({
  stage,
  position,
  isActive,
  isDark,
  onSelect,
}: {
  stage: DevOpsStage
  position: THREE.Vector3
  isActive: boolean
  isDark: boolean
  onSelect: (id: string | null) => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const ringRef = useRef<THREE.Mesh>(null)

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const targetScale = isActive ? 1.45 : 1.0
    if (meshRef.current) {
      easing.damp(meshRef.current.scale, "x", targetScale, 0.15, delta)
      easing.damp(meshRef.current.scale, "y", targetScale, 0.15, delta)
      easing.damp(meshRef.current.scale, "z", targetScale, 0.15, delta)
      meshRef.current.rotation.y += delta * (isActive ? 1.5 : 0.45)
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * (isActive ? 1.8 : 0.5)
      const ringScale = isActive ? 1.55 : 1.0
      easing.damp(ringRef.current.scale, "x", ringScale, 0.15, delta)
      easing.damp(ringRef.current.scale, "y", ringScale, 0.15, delta)
    }
  })

  return (
    <group position={[position.x, position.y, position.z]}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = "pointer"
          onSelect(stage.id)
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto"
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(isActive ? null : stage.id)
        }}
      >
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color={stage.colorHex}
          emissive={stage.colorHex}
          emissiveIntensity={isActive ? 1.35 : 0.55}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={ringRef}>
        <torusGeometry args={[0.31, 0.018, 12, 36]} />
        <meshBasicMaterial color={stage.colorHex} transparent opacity={isActive ? 0.95 : 0.45} />
      </mesh>

      <SpriteLabel
        text={stage.label}
        position={[0, -0.46, 0]}
        active={isActive}
        isDark={isDark}
        accentColor={stage.colorHex}
        scale={0.34}
      />
    </group>
  )
}

function DevOpsInfinityInner({ activeStageId, onSelectStage }: DevOpsInfinitySceneProps) {
  const palette = useSceneTheme()
  const groupRef = useRef<THREE.Group>(null)
  const packetsRef = useRef<THREE.InstancedMesh>(null)

  const curve = useMemo(() => new LemniscateCurve(), [])

  const { coreGeo, sheathGeo, stagePositions } = useMemo(() => {
    const core = new THREE.TubeGeometry(curve, 180, 0.095, 16, true)
    const sheath = new THREE.TubeGeometry(curve, 180, 0.175, 12, true)
    const positions = DEVOPS_STAGES.map((stage) => curve.getPoint(stage.t))
    return { coreGeo: core, sheathGeo: sheath, stagePositions: positions }
  }, [curve])

  const flowMaterial = useMemo(
    () =>
      createFlowBeamMaterial({
        colorA: palette.corePrimary,
        colorB: palette.coreSecondary,
        pulseColor: palette.isDark ? "#a5f3fc" : "#ffffff",
        speed: 0.18,
      }),
    [palette.corePrimary, palette.coreSecondary, palette.isDark],
  )

  useEffect(() => {
    return () => {
      coreGeo.dispose()
      sheathGeo.dispose()
      flowMaterial.dispose()
    }
  }, [coreGeo, sheathGeo, flowMaterial])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tempPos = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const elapsed = state.clock.elapsedTime
    flowMaterial.uniforms.uTime.value = elapsed

    // Gentle camera focus shift when a stage is active
    const activeIndex = DEVOPS_STAGES.findIndex((s) => s.id === activeStageId)
    const targetCamX = activeIndex >= 0 ? stagePositions[activeIndex].x * 0.25 : 0
    const targetCamY = activeIndex >= 0 ? stagePositions[activeIndex].y * 0.2 : 0.2
    easing.damp3(state.camera.position, [targetCamX, targetCamY, 7.6], 0.25, delta)
    state.camera.lookAt(0, 0, 0)

    if (groupRef.current) {
      groupRef.current.rotation.x = Math.sin(elapsed * 0.35) * 0.08
      groupRef.current.rotation.y = Math.cos(elapsed * 0.25) * 0.1
    }

    if (packetsRef.current) {
      const count = 6
      for (let i = 0; i < count; i++) {
        const t = (elapsed * 0.11 + i / count) % 1
        curve.getPoint(t, tempPos)
        dummy.position.copy(tempPos)
        dummy.scale.setScalar(1)
        dummy.updateMatrix()
        packetsRef.current.setMatrixAt(i, dummy.matrix)
      }
      packetsRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <>
      <ambientLight intensity={palette.isDark ? 0.65 : 0.95} />
      <directionalLight position={[4, 5, 6]} intensity={1.1} />
      <pointLight position={[-4, -2, 4]} intensity={0.8} color={palette.corePrimary} />

      <group ref={groupRef}>
        <mesh geometry={coreGeo} material={flowMaterial} />
        <mesh geometry={sheathGeo}>
          <meshBasicMaterial
            color={palette.tubeSheath}
            wireframe
            transparent
            opacity={palette.isDark ? 0.14 : 0.18}
          />
        </mesh>

        <instancedMesh ref={packetsRef} args={[undefined, undefined, 6]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshBasicMaterial color={palette.isDark ? "#ffffff" : "#0284c7"} />
        </instancedMesh>

        {DEVOPS_STAGES.map((stage, idx) => (
          <StageNode
            key={stage.id}
            stage={stage}
            position={stagePositions[idx]}
            isActive={activeStageId === stage.id}
            isDark={palette.isDark}
            onSelect={onSelectStage}
          />
        ))}
      </group>
    </>
  )
}

function DevOpsInfinityFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-3xl border border-border/60 bg-card/40 p-8">
      <div className="grid grid-cols-4 gap-4 w-full max-w-2xl">
        {DEVOPS_STAGES.map((stage) => (
          <div
            key={stage.id}
            className={`rounded-2xl border p-4 text-center ${stage.bgClass} ${stage.borderClass}`}
          >
            <div className={`text-sm font-bold ${stage.textClass}`}>{stage.label}</div>
            <div className="mt-1 text-[11px] text-muted-foreground">{stage.tools[0]}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DevOpsInfinityScene({ activeStageId, onSelectStage }: DevOpsInfinitySceneProps) {
  return (
    <SceneCanvas
      camera={{ position: [0, 0.2, 7.6], fov: 44 }}
      fallback={<DevOpsInfinityFallback />}
      className="h-[400px] lg:h-[440px] w-full rounded-3xl border border-border/60 bg-slate-100/60 dark:bg-slate-950/60 backdrop-blur-xl"
      ariaLabel="Interactive 3D DevOps Infinity Lifecycle"
      srDescription={`3D continuous DevOps infinity loop across 8 stages: ${DEVOPS_STAGES.map((s) => `${s.label} (${s.tools.join(", ")})`).join("; ")}.`}
    >
      <DevOpsInfinityInner activeStageId={activeStageId} onSelectStage={onSelectStage} />
    </SceneCanvas>
  )
}
