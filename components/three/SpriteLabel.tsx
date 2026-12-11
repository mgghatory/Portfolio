"use client"

import { useEffect, useMemo } from "react"
import * as THREE from "three"

interface SpriteLabelProps {
  text: string
  subtext?: string
  position: [number, number, number]
  active?: boolean
  isDark?: boolean
  scale?: number
  accentColor?: string
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

export function SpriteLabel({
  text,
  subtext,
  position,
  active = false,
  isDark = true,
  scale = 0.34,
  accentColor = "#22d3ee",
}: SpriteLabelProps) {
  const { texture, aspect } = useMemo(() => {
    if (typeof document === "undefined") {
      return { texture: null, aspect: 2.5 }
    }

    const dpr = 2
    const fontSize = 24 * dpr
    const font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return { texture: null, aspect: 2.5 }

    ctx.font = font
    const textWidth = ctx.measureText(text).width
    const subWidth = subtext ? ctx.measureText(` ${subtext}`).width : 0
    const padX = 24 * dpr
    const padY = 12 * dpr
    const width = Math.ceil(textWidth + subWidth + padX * 2)
    const height = Math.ceil(fontSize + padY * 2)

    canvas.width = width
    canvas.height = height

    ctx.font = font
    ctx.textBaseline = "middle"

    // Background pill
    drawRoundedRect(ctx, 2, 2, width - 4, height - 4, (height - 4) / 2)
    if (active) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)"
    } else if (isDark) {
      ctx.fillStyle = "rgba(2, 6, 23, 0.84)"
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)"
    }
    ctx.fill()

    ctx.lineWidth = active ? 3.5 : 2
    ctx.strokeStyle = active
      ? accentColor
      : isDark
        ? "rgba(255, 255, 255, 0.18)"
        : "rgba(100, 116, 139, 0.38)"
    ctx.stroke()

    // Main label text
    ctx.fillStyle = active || isDark ? "#f8fafc" : "#0f172a"
    ctx.fillText(text, padX, height / 2 + 1)

    // Optional latency / status subtext
    if (subtext) {
      ctx.fillStyle = active || isDark ? "#34d399" : "#059669"
      ctx.fillText(` ${subtext}`, padX + textWidth, height / 2 + 1)
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.needsUpdate = true

    return { texture: tex, aspect: width / height }
  }, [text, subtext, active, isDark, accentColor])

  useEffect(() => {
    return () => {
      texture?.dispose()
    }
  }, [texture])

  if (!texture) return null

  const spriteHeight = active ? scale * 1.12 : scale
  const spriteWidth = spriteHeight * aspect

  return (
    <sprite position={position} scale={[spriteWidth, spriteHeight, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  )
}
