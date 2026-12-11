"use client"

import React, { useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { Line } from "@react-three/drei"
import { easing } from "maath"
import type { SkillItem } from "@/data/portfolio"
import { SceneCanvas } from "./SceneCanvas"
import { SpriteLabel } from "./SpriteLabel"
import { useSceneTheme } from "./useSceneTheme"

export type ClusterStatus = "healthy" | "chaos" | "healing"

interface ClusterPodNode {
  skill: SkillItem
  homePos: THREE.Vector3
  chaosOffset: THREE.Vector3
  chaosRot: [number, number, number]
  phase: number
}

interface NamespaceHub {
  name: string
  pos: THREE.Vector3
  color: string
  pods: ClusterPodNode[]
}

interface ClusterChaosSceneProps {
  categories: Record<string, SkillItem[]>
  status: ClusterStatus
}

const NAMESPACE_LAYOUT: Array<{ x: number; z: number; color: string }> = [
  { x: -2.4, z: -1.1, color: "#3b82f6" },
  { x: 2.4, z: -1.1, color: "#8b5cf6" },
  { x: -2.4, z: 1.3, color: "#10b981" },
  { x: 2.4, z: 1.3, color: "#06b6d4" },
]

function PodCube({
  node,
  hubColor,
  status,
}: {
  node: ClusterPodNode
  hubColor: string
  status: ClusterStatus
}) {
  const groupRef = useRef<THREE.Group>(null)
  const beaconRef = useRef<THREE.MeshBasicMaterial>(null)

  const beaconColor =
    status === "chaos" ? "#ef4444" : status === "healing" ? "#f59e0b" : "#10b981"

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const elapsed = state.clock.elapsedTime
    if (!groupRef.current) return

    if (status === "chaos") {
      const jitterX = Math.sin(elapsed * 8 + node.phase) * 0.14
      const jitterY = Math.cos(elapsed * 7 + node.phase) * 0.14
      easing.damp3(
        groupRef.current.position,
        [
          node.homePos.x + node.chaosOffset.x + jitterX,
          node.homePos.y + node.chaosOffset.y + jitterY,
          node.homePos.z + node.chaosOffset.z,
        ],
        0.16,
        delta,
      )
      groupRef.current.rotation.x += delta * node.chaosRot[0]
      groupRef.current.rotation.y += delta * node.chaosRot[1]
      groupRef.current.rotation.z += delta * node.chaosRot[2]
    } else {
      const hoverY = Math.sin(elapsed * 1.4 + node.phase) * 0.07
      easing.damp3(
        groupRef.current.position,
        [node.homePos.x, node.homePos.y + hoverY, node.homePos.z],
        status === "healing" ? 0.25 : 0.18,
        delta,
      )
      easing.damp(groupRef.current.rotation, "x", 0, 0.25, delta)
      easing.damp(groupRef.current.rotation, "y", Math.sin(elapsed * 0.5 + node.phase) * 0.25, 0.25, delta)
      easing.damp(groupRef.current.rotation, "z", 0, 0.25, delta)
    }

    if (beaconRef.current) {
      beaconRef.current.color.set(beaconColor)
    }
  })

  return (
    <group ref={groupRef} position={[node.homePos.x, node.homePos.y, node.homePos.z]}>
      <mesh>
        <boxGeometry args={[0.38, 0.38, 0.38]} />
        <meshStandardMaterial
          color={status === "chaos" ? "#7f1d1d" : hubColor}
          emissive={status === "chaos" ? "#dc2626" : hubColor}
          emissiveIntensity={status === "chaos" ? 0.65 : 0.28}
          roughness={0.28}
          metalness={0.5}
        />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshBasicMaterial ref={beaconRef} color={beaconColor} />
      </mesh>
    </group>
  )
}

function ClusterChaosInner({ categories, status }: ClusterChaosSceneProps) {
  const palette = useSceneTheme()
  const rigRef = useRef<THREE.Group>(null)

  const hubs = useMemo<NamespaceHub[]>(() => {
    return Object.entries(categories).map(([catName, skillList], catIdx) => {
      const layout = NAMESPACE_LAYOUT[catIdx % NAMESPACE_LAYOUT.length]
      const hubPos = new THREE.Vector3(layout.x, -0.35, layout.z)

      const pods: ClusterPodNode[] = skillList.map((skill, idx) => {
        const angle = (idx / Math.max(1, skillList.length)) * Math.PI * 2 + 0.4
        const radius = 0.72
        const homePos = new THREE.Vector3(
          hubPos.x + Math.cos(angle) * radius,
          0.32 + (idx % 2) * 0.16,
          hubPos.z + Math.sin(angle) * radius,
        )
        // Deterministic chaos scatter vector (never Math.random in render)
        const seed = catIdx * 11 + idx * 7 + 1
        const chaosOffset = new THREE.Vector3(
          Math.sin(seed * 1.7) * 0.9,
          0.55 + Math.abs(Math.cos(seed * 2.3)) * 0.9,
          Math.cos(seed * 1.3) * 0.9,
        )
        return {
          skill,
          homePos,
          chaosOffset,
          chaosRot: [1.8 + (seed % 3) * 0.6, 2.2 + (seed % 4) * 0.4, 1.4],
          phase: seed * 0.6,
        }
      })

      return { name: catName, pos: hubPos, color: layout.color, pods }
    })
  }, [categories])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (rigRef.current) {
      rigRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.18
    }
    const camZ = status === "chaos" ? 7.9 : 7.4
    easing.damp3(state.camera.position, [0, 3.1, camZ], 0.25, delta)
    state.camera.lookAt(0, 0.1, 0)
  })

  return (
    <>
      <ambientLight intensity={palette.isDark ? 0.6 : 0.95} />
      <directionalLight position={[4, 6, 4]} intensity={1.2} />
      <pointLight
        position={[0, 2.5, 0]}
        intensity={status === "chaos" ? 2.2 : 1.1}
        color={status === "chaos" ? "#ef4444" : palette.corePrimary}
      />

      <group ref={rigRef}>
        {/* Floor Grid */}
        <gridHelper args={[12, 18, palette.corePrimary, palette.gridColor]} position={[0, -0.55, 0]} />

        {/* Central Kube Control Hub */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 0.3, 6]} />
          <meshStandardMaterial
            color={status === "chaos" ? "#ef4444" : palette.corePrimary}
            emissive={status === "chaos" ? "#ef4444" : palette.coreSecondary}
            emissiveIntensity={0.6}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>

        {hubs.map((hub) => (
          <group key={hub.name}>
            {/* Namespace Ring Pad */}
            <mesh position={[hub.pos.x, -0.42, hub.pos.z]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.92, 1.02, 32]} />
              <meshBasicMaterial
                color={status === "chaos" ? "#ef4444" : hub.color}
                transparent
                opacity={0.7}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Control-plane to namespace link */}
            {status !== "chaos" && (
              <Line
                points={[
                  [0, 0.05, 0],
                  [hub.pos.x, -0.35, hub.pos.z],
                ]}
                color={status === "healing" ? "#f59e0b" : hub.color}
                lineWidth={1.4}
                transparent
                opacity={0.55}
              />
            )}

            <SpriteLabel
              text={hub.name}
              position={[hub.pos.x, -0.45, hub.pos.z + 1.18]}
              isDark={palette.isDark}
              accentColor={hub.color}
              scale={0.34}
            />

            {hub.pods.map((node) => (
              <PodCube key={node.skill.podId} node={node} hubColor={hub.color} status={status} />
            ))}
          </group>
        ))}
      </group>
    </>
  )
}

function ClusterFallback({ status }: { status: ClusterStatus }) {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-3xl border border-border/60 bg-card/50 p-6 font-mono text-xs">
      <span>
        K8S CLUSTER TOPOLOGY // STATUS:{" "}
        <strong className={status === "chaos" ? "text-red-500" : status === "healing" ? "text-amber-500" : "text-emerald-500"}>
          {status.toUpperCase()}
        </strong>
      </span>
    </div>
  )
}

export function ClusterChaosScene({ categories, status }: ClusterChaosSceneProps) {
  return (
    <SceneCanvas
      camera={{ position: [0, 3.1, 7.4], fov: 44 }}
      fallback={<ClusterFallback status={status} />}
      className="h-[240px] sm:h-[320px] md:h-[340px] w-full rounded-3xl border border-border/60 bg-slate-100/60 dark:bg-slate-950/60 backdrop-blur-xl mb-8 sm:mb-10"
      ariaLabel="Interactive 3D Kubernetes Cluster Resilience Visualizer"
      srDescription={`3D Kubernetes topology showing ${Object.keys(categories).join(", ")} namespaces. Current cluster status: ${status}.`}
    >
      <ClusterChaosInner categories={categories} status={status} />
    </SceneCanvas>
  )
}
