"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { LazyImage } from "@/components/LazyImage"
import { useUiSound } from "@/components/SoundProvider"
import type { ProjectItem } from "@/data/portfolio"

export interface LiquidGlassCardItem {
  id: string
  eyebrow: string
  title: string
  image: string
  tags: string[]
  statusLabel?: string
  ctaHint?: string
  imagePadding?: number
}

export interface LiquidGlassCardCarouselProps {
  items: LiquidGlassCardItem[]
  activeIndex: number
  stepRequest?: { dir: -1 | 1; seq: number } | null
  onActiveIndexChange: (index: number) => void
  onSelectItem: (item: LiquidGlassCardItem) => void
  isDark: boolean
  autoAdvanceMs?: number
  ariaLabel?: string
}

export interface LiquidGlassCarouselProps {
  projects: ProjectItem[]
  activeIndex: number
  stepRequest?: { dir: -1 | 1; seq: number } | null
  onActiveIndexChange: (index: number) => void
  onSelectProject: (project: ProjectItem) => void
  isDark: boolean
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uCardSize;
  uniform float uOffset;
  uniform float uVelocity;

  varying vec2 vUv;
  varying float vOuterT;

  void main() {
    vUv = uv;
    vec2 p = (uv - 0.5) * 2.0;

    float d = clamp(abs(uOffset), 0.0, 1.35);
    float smoothD = smoothstep(0.0, 1.0, d);
    float side = uOffset >= 0.0 ? 1.0 : -1.0;

    // 0.0 on inner edge facing center, 1.0 on outer edge facing viewport margin
    float outerT = clamp(0.5 + 0.5 * p.x * side, 0.0, 1.0);
    vOuterT = outerT;

    // Horizontal elongation as card enters the outer optical zone
    float velStretch = clamp(abs(uVelocity) * 0.035, 0.0, 0.14);
    float xScale = mix(1.0, 1.26, smoothD) + velStretch * smoothD;

    // Concave lens pinch along inner/middle region + vertical flare at outer edge
    float yBase = mix(1.0, 0.78, smoothD);
    float waist = -0.12 * sin(outerT * 3.14159265);
    float outerFlare = 0.28 * pow(outerT, 2.05);
    float yScale = yBase + smoothD * (waist + outerFlare);

    // Subtle glass bow along outer horizontal corners
    p.x *= xScale;
    p.x += side * smoothD * 0.055 * pow(outerT, 2.0) * (p.y * p.y);
    p.y *= yScale;

    vec3 transformed = vec3(p * (uCardSize * 0.5), position.z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uOffset;
  uniform float uVelocity;
  uniform float uIsDark;

  varying vec2 vUv;
  varying float vOuterT;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    float side = uOffset >= 0.0 ? 1.0 : -1.0;
    float absOffset = abs(uOffset);

    // Smooth optical refraction gradient: 0.0 at center slot, seamlessly ramping toward outer side-card lip
    float lens = smoothstep(0.04, 0.90, absOffset);
    float outerSmear = pow(smoothstep(0.10, 0.98, vOuterT), 1.45);
    float motionBoost = smoothstep(0.02, 0.45, absOffset) * clamp(abs(uVelocity) * 0.14, 0.0, 0.22);
    float refract = clamp(lens * outerSmear + motionBoost, 0.0, 1.0);

    // Crisp squircle SDF matching reference geometry
    vec2 centeredUv = vUv - 0.5;
    float sdf = sdRoundedBox(centeredUv, vec2(0.472), 0.132);

    float edgeBlur = mix(0.0045, 0.050, refract);
    float mask = 1.0 - smoothstep(-0.004, edgeBlur, sdf);

    // Outer luminous chromatic rim + inner caustic dispersion band
    float haloBand = exp(-pow((sdf - 0.009) / 0.032, 2.0));
    float innerCausticBand = exp(-pow((sdf + 0.024) / 0.038, 2.0));

    if (mask < 0.004 && (refract < 0.015 || haloBand < 0.02)) {
      discard;
    }

    // Unified single sampling path (no non-uniform branch before texture2D, avoiding mipmap dFdx/dFdy seams)
    vec3 acc = vec3(0.0);
    float totalWeight = 0.0;
    vec2 streakDir = vec2(side, 0.0);
    float blurSpan = refract * 0.155;
    float caShift = refract * 0.058;
    float verticalBow = (vUv.y - 0.5) * refract * 0.030;

    for (int i = -5; i <= 5; i++) {
      float fi = float(i) / 5.0;
      float w = 1.0 - abs(fi) * 0.55;
      vec2 baseUv = vUv + streakDir * (fi * blurSpan) + vec2(0.0, verticalBow);

      vec2 rUv = clamp(baseUv + streakDir * caShift, vec2(0.002), vec2(0.998));
      vec2 gUv = clamp(baseUv, vec2(0.002), vec2(0.998));
      vec2 bUv = clamp(baseUv - streakDir * (caShift * 1.28), vec2(0.002), vec2(0.998));

      float r = texture2D(uTexture, rUv).r;
      float g = texture2D(uTexture, gUv).g;
      float b = texture2D(uTexture, bUv).b;

      acc += vec3(r, g, b) * w;
      totalWeight += w;
    }

    vec3 sampledColor = acc / max(totalWeight, 0.0001);

    // Subtle hairline specular rim fading smoothly as refraction grows
    float centerCrisp = 1.0 - smoothstep(0.0, 0.14, refract);
    float borderDist = abs(sdf + 0.0025);
    float hairline = 1.0 - smoothstep(0.0, 0.005, borderDist);
    sampledColor = mix(sampledColor, vec3(0.95, 0.97, 1.0), hairline * centerCrisp * mix(0.06, 0.16, uIsDark));

    // Prismatic cyan/azure halo + warm amber inner caustic along outer refracted edge
    float rimZone = lens * smoothstep(0.32, 0.96, vOuterT);
    vec3 cyanFringe = vec3(0.07, 0.74, 1.0);
    vec3 azureFringe = vec3(0.24, 0.48, 1.0);
    vec3 amberFringe = vec3(1.0, 0.58, 0.18);

    sampledColor += cyanFringe * (haloBand * rimZone * 0.72);
    sampledColor += azureFringe * (haloBand * rimZone * 0.24);
    sampledColor += amberFringe * (innerCausticBand * rimZone * 0.30);

    float distanceFade = 1.0 - smoothstep(1.18, 1.65, absOffset);
    float rimGlowAlpha = haloBand * rimZone * 0.74;
    float finalAlpha = clamp(max(mask, rimGlowAlpha), 0.0, 1.0) * distanceFade;

    if (finalAlpha < 0.004) {
      discard;
    }

    vec3 haloColor = mix(azureFringe, cyanFringe, 0.72);
    vec3 outColor = mix(haloColor, sampledColor, clamp(mask / max(finalAlpha, 0.001), 0.0, 1.0));
    gl_FragColor = vec4(outColor, finalAlpha);
  }
`

function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0
  return ((index % length) + length) % length
}

function wrapShortestDelta(delta: number, length: number): number {
  if (length <= 1) return 0
  let d = ((delta % length) + length) % length
  if (d > length / 2) d -= length
  return d
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function renderCardCanvas(
  canvas: HTMLCanvasElement,
  item: LiquidGlassCardItem,
  index: number,
  loadedImage: HTMLImageElement | null,
) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  const size = canvas.width
  ctx.clearRect(0, 0, size, size)

  // Deep monochrome obsidian card surface so silhouette + cyan/amber dispersion pop on #FFFFFF and #0E0E0D
  const bg = ctx.createRadialGradient(
    size * 0.25,
    size * 0.15,
    size * 0.08,
    size * 0.5,
    size * 0.55,
    size * 0.85,
  )
  bg.addColorStop(0, "#242529")
  bg.addColorStop(0.55, "#16171A")
  bg.addColorStop(1, "#0E0F12")
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, size, size)

  // Subtle top specular sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, size * 0.35)
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.07)")
  sheen.addColorStop(1, "rgba(255, 255, 255, 0.0)")
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, size, size * 0.35)

  // Fine engineering dot grid across outer card body
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)"
  for (let gx = 48; gx < size - 32; gx += 40) {
    for (let gy = 48; gy < size - 32; gy += 40) {
      ctx.fillRect(gx, gy, 2, 2)
    }
  }

  // Top editorial metadata header (safely inset from squircle corner radius)
  const indexLabel = String(index + 1).padStart(2, "0")
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = "rgba(245, 245, 242, 0.68)"
  ctx.textBaseline = "middle"
  ctx.fillText(`${indexLabel} // ${item.eyebrow.toUpperCase()}`, 102, 92, size - 340)

  // Status emerald indicator on top right
  const statusText = (item.statusLabel ?? "LIVE").toUpperCase()
  const statusWidth = ctx.measureText(statusText).width
  const dotX = size - 116 - statusWidth
  ctx.beginPath()
  ctx.arc(dotX, 92, 6, 0, Math.PI * 2)
  ctx.fillStyle = "#4ADE80"
  ctx.fill()
  ctx.font = '600 20px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = "#4ADE80"
  ctx.fillText(statusText, dotX + 16, 92)

  // Crisp inner preview viewport for the card visual
  const frameX = 82
  const frameY = 136
  const frameW = size - 164
  const frameH = 576

  ctx.save()
  drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 32)
  ctx.fillStyle = "#F7F7F4"
  ctx.fill()
  ctx.clip()

  if (loadedImage && loadedImage.naturalWidth > 0 && loadedImage.naturalHeight > 0) {
    const pad = item.imagePadding ?? 18
    const availW = frameW - pad * 2
    const availH = frameH - pad * 2
    const scale = Math.min(availW / loadedImage.naturalWidth, availH / loadedImage.naturalHeight)
    const drawW = loadedImage.naturalWidth * scale
    const drawH = loadedImage.naturalHeight * scale
    const drawX = frameX + (frameW - drawW) / 2
    const drawY = frameY + (frameH - drawH) / 2
    ctx.drawImage(loadedImage, drawX, drawY, drawW, drawH)
  } else {
    ctx.strokeStyle = "rgba(22, 22, 21, 0.08)"
    ctx.lineWidth = 2
    for (let lx = frameX + 48; lx < frameX + frameW; lx += 64) {
      ctx.beginPath()
      ctx.moveTo(lx, frameY)
      ctx.lineTo(lx, frameY + frameH)
      ctx.stroke()
    }
    ctx.font = '600 26px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = "#4A4A46"
    ctx.textAlign = "center"
    ctx.fillText(item.eyebrow, size / 2, frameY + frameH / 2)
    ctx.textAlign = "left"
  }
  ctx.restore()

  // Crisp frame rim
  ctx.save()
  drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 32)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)"
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()

  // Bottom title (safely inset from rounded squircle corners)
  ctx.font = '700 40px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif'
  ctx.fillStyle = "#F5F5F2"
  ctx.fillText(item.title, 96, 774, size - 192)

  // Stack / credential pills row
  let pillX = 96
  const pillY = 818
  ctx.font = '500 20px ui-monospace, SFMono-Regular, Menlo, monospace'
  for (const tag of item.tags.slice(0, 4)) {
    const labelW = ctx.measureText(tag).width
    const boxW = labelW + 30
    if (pillX + boxW > size - 96) break

    drawRoundedRectPath(ctx, pillX, pillY, boxW, 40, 20)
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
    ctx.fill()
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)"
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.fillStyle = "rgba(245, 245, 242, 0.9)"
    ctx.fillText(tag, pillX + 15, pillY + 21)
    pillX += boxW + 10
  }

  // Bottom subtle callout
  ctx.font = '500 19px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = "rgba(245, 245, 242, 0.56)"
  ctx.fillText(item.ctaHint ?? "CLICK TO INSPECT ->", 104, 898)
}

function createCardTexture(item: LiquidGlassCardItem, index: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 1024
  canvas.height = 1024

  renderCardCanvas(canvas, item, index, null)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  texture.anisotropy = 4
  texture.needsUpdate = true

  const img = new window.Image()
  img.crossOrigin = "anonymous"
  img.onload = () => {
    renderCardCanvas(canvas, item, index, img)
    texture.needsUpdate = true
  }
  img.src = item.image

  return texture
}

export function LiquidGlassCardCarousel({
  items,
  activeIndex,
  stepRequest,
  onActiveIndexChange,
  onSelectItem,
  isDark,
  autoAdvanceMs = 0,
  ariaLabel = "Interactive Three.js liquid chromatic carousel",
}: LiquidGlassCardCarouselProps) {
  const { playDialDetent } = useUiSound()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [fallbackMode, setFallbackMode] = useState(false)
  const [hovered, setHovered] = useState(false)

  // Latest prop callbacks inside Three.js RAF/event closure
  const itemsRef = useRef(items)
  const activeIndexRef = useRef(activeIndex)
  const isDarkRef = useRef(isDark)
  const playDialDetentRef = useRef(playDialDetent)
  const onActiveIndexChangeRef = useRef(onActiveIndexChange)
  const onSelectItemRef = useRef(onSelectItem)

  itemsRef.current = items
  activeIndexRef.current = activeIndex
  isDarkRef.current = isDark
  playDialDetentRef.current = playDialDetent
  onActiveIndexChangeRef.current = onActiveIndexChange
  onSelectItemRef.current = onSelectItem

  // Sync hook shared between Three.js effect and external activeIndex / step updates
  const syncExternalIndexRef = useRef<((nextIdx: number) => void) | null>(null)
  const applyStepRef = useRef<((dir: -1 | 1, silent?: boolean) => void) | null>(null)

  useEffect(() => {
    syncExternalIndexRef.current?.(activeIndex)
  }, [activeIndex])

  useEffect(() => {
    if (!stepRequest) return
    if (applyStepRef.current) {
      applyStepRef.current(stepRequest.dir, false)
    } else {
      const len = itemsRef.current.length
      if (len > 1) {
        onActiveIndexChangeRef.current(wrapIndex(activeIndexRef.current + stepRequest.dir, len))
      }
    }
  }, [stepRequest])

  // Optional silent auto-advance (used on certifications carousel)
  useEffect(() => {
    if (!autoAdvanceMs || items.length <= 1 || hovered) return
    const timer = window.setInterval(() => {
      if (applyStepRef.current) {
        applyStepRef.current(1, true)
      } else {
        onActiveIndexChangeRef.current(wrapIndex(activeIndexRef.current + 1, itemsRef.current.length))
      }
    }, autoAdvanceMs)
    return () => window.clearInterval(timer)
  }, [autoAdvanceMs, hovered, items.length])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reducedMotionQuery.matches) {
      setFallbackMode(true)
      return
    }

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      setFallbackMode(true)
      return
    }

    setFallbackMode(false)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)

    const canvas = renderer.domElement
    canvas.style.display = "block"
    canvas.style.position = "relative"
    canvas.style.zIndex = "1"
    canvas.style.width = "100%"
    canvas.style.height = "100%"
    canvas.style.touchAction = "pan-y"
    canvas.style.userSelect = "none"
    canvas.style.webkitUserSelect = "none"
    canvas.style.cursor = "grab"

    container.innerHTML = ""
    container.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100)
    camera.position.z = 10

    const geometry = new THREE.PlaneGeometry(1, 1, 48, 48)
    const textures = itemsRef.current.map((item, idx) => createCardTexture(item, idx))

    const SLOT_OFFSETS = [-2, -1, 0, 1, 2]
    interface SlotMesh {
      slotOffset: number
      mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
    }

    const slots: SlotMesh[] = SLOT_OFFSETS.map((slotOffset) => {
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTexture: { value: textures[0] ?? null },
          uCardSize: { value: 300 },
          uOffset: { value: slotOffset },
          uVelocity: { value: 0 },
          uIsDark: { value: isDarkRef.current ? 1.0 : 0.0 },
        },
      })

      const mesh = new THREE.Mesh(geometry, material)
      mesh.frustumCulled = false
      scene.add(mesh)
      return { slotOffset, mesh }
    })

    // Layout metrics updated via ResizeObserver
    let viewWidth = container.clientWidth || 1000
    let viewHeight = container.clientHeight || 400
    let cardSize = 300
    let cardSpacing = 440

    const updateLayout = () => {
      if (!container) return
      viewWidth = Math.max(container.clientWidth, 1)
      viewHeight = Math.max(container.clientHeight, 1)

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(viewWidth, viewHeight, false)

      camera.left = -viewWidth / 2
      camera.right = viewWidth / 2
      camera.top = viewHeight / 2
      camera.bottom = -viewHeight / 2
      camera.updateProjectionMatrix()

      if (viewWidth < 640) {
        cardSize = Math.min(viewHeight * 0.78, viewWidth * 0.64)
        cardSpacing = cardSize * 1.18
      } else {
        cardSize = Math.max(230, Math.min(340, Math.min(viewHeight * 0.82, viewWidth * 0.255)))
        cardSpacing = Math.max(cardSize * 1.48, viewWidth * 0.345)
      }
    }

    updateLayout()
    const resizeObserver = new ResizeObserver(updateLayout)
    resizeObserver.observe(container)

    // Continuous spring position state in slot units
    let currentPos = activeIndexRef.current
    let targetPos = activeIndexRef.current
    let velocity = 0
    let isDragging = false
    let activePointerId: number | null = null
    let dragStartX = 0
    let lastPointerX = 0
    let lastPointerTime = 0
    let totalDragTravel = 0
    let ignoreNextExternalSync = false

    syncExternalIndexRef.current = (nextIdx: number) => {
      if (ignoreNextExternalSync) {
        ignoreNextExternalSync = false
        return
      }
      const len = itemsRef.current.length
      if (len <= 1) return
      const currentWrapped = wrapIndex(Math.round(targetPos), len)
      const delta = wrapShortestDelta(nextIdx - currentWrapped, len)
      if (delta !== 0) {
        targetPos += delta
      }
    }

    const commitWrappedIndex = (snappedSlot: number, silent = false) => {
      const len = itemsRef.current.length
      if (len <= 0) return
      const wrapped = wrapIndex(snappedSlot, len)
      if (wrapped !== activeIndexRef.current) {
        ignoreNextExternalSync = true
        if (!silent) {
          playDialDetentRef.current()
        }
        onActiveIndexChangeRef.current(wrapped)
      }
    }

    applyStepRef.current = (dir: -1 | 1, silent = false) => {
      const len = itemsRef.current.length
      if (len <= 1) return
      targetPos = Math.round(targetPos) + dir
      commitWrappedIndex(targetPos, silent)
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return
      isDragging = true
      activePointerId = e.pointerId
      dragStartX = e.clientX
      lastPointerX = e.clientX
      lastPointerTime = performance.now()
      totalDragTravel = 0
      velocity = 0
      canvas.style.cursor = "grabbing"
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        // Ignore if capture is unsupported
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging || e.pointerId !== activePointerId) return
      const now = performance.now()
      const dx = e.clientX - lastPointerX
      const dt = Math.max((now - lastPointerTime) / 1000, 0.004)
      totalDragTravel += Math.abs(dx)

      const deltaSlots = -dx / Math.max(cardSpacing, 1)
      currentPos += deltaSlots
      targetPos = currentPos
      velocity = THREE.MathUtils.lerp(velocity, deltaSlots / dt, 0.45)

      lastPointerX = e.clientX
      lastPointerTime = now

      const len = itemsRef.current.length
      if (len > 1) {
        const nearest = wrapIndex(Math.round(currentPos), len)
        if (nearest !== activeIndexRef.current) {
          ignoreNextExternalSync = true
          onActiveIndexChangeRef.current(nearest)
        }
      }
    }

    const finishPointerInteraction = (e: PointerEvent, wasCancelled: boolean) => {
      if (!isDragging || e.pointerId !== activePointerId) return
      isDragging = false
      activePointerId = null
      canvas.style.cursor = "grab"
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId)
        }
      } catch {
        // Ignore release errors
      }

      const len = itemsRef.current.length
      if (len === 0) return

      // Tap / Click interaction when minimal pointer travel
      if (!wasCancelled && totalDragTravel < 8) {
        const rect = canvas.getBoundingClientRect()
        const localX = dragStartX - rect.left - rect.width / 2
        if (Math.abs(localX) <= cardSize * 0.54) {
          const currentItem = itemsRef.current[wrapIndex(Math.round(targetPos), len)]
          if (currentItem) {
            onSelectItemRef.current(currentItem)
          }
          return
        }

        if (len > 1) {
          const step = localX < 0 ? -1 : 1
          targetPos = Math.round(currentPos) + step
          commitWrappedIndex(targetPos)
        }
        return
      }

      if (len <= 1) {
        targetPos = 0
        return
      }

      // Momentum throw + snap to nearest slot
      const throwSlots = THREE.MathUtils.clamp(velocity * 0.22, -1.6, 1.6)
      targetPos = Math.round(currentPos + throwSlots)
      commitWrappedIndex(targetPos)
    }

    const onPointerUp = (e: PointerEvent) => finishPointerInteraction(e, false)
    const onPointerCancel = (e: PointerEvent) => finishPointerInteraction(e, true)

    canvas.addEventListener("pointerdown", handlePointerDown)
    canvas.addEventListener("pointermove", handlePointerMove)
    canvas.addEventListener("pointerup", onPointerUp)
    canvas.addEventListener("pointercancel", onPointerCancel)

    let isVisible = true
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.02 },
    )
    intersectionObserver.observe(container)

    let rafId = 0
    let prevTime = performance.now()

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame)
      if (!isVisible) {
        prevTime = now
        return
      }

      const dt = Math.min((now - prevTime) / 1000, 0.05)
      prevTime = now

      const count = itemsRef.current.length
      if (count === 0) return

      if (!isDragging) {
        const diff = targetPos - currentPos
        const nextPos = THREE.MathUtils.lerp(currentPos, targetPos, 1 - Math.exp(-10.5 * dt))
        velocity = (nextPos - currentPos) / Math.max(dt, 0.008)
        currentPos = Math.abs(diff) < 0.0006 ? targetPos : nextPos
      }

      const centerSlot = Math.round(currentPos)
      const isSingle = count === 1

      for (const slot of slots) {
        if (isSingle && slot.slotOffset !== 0) {
          slot.mesh.visible = false
          continue
        }

        slot.mesh.visible = true
        const virtualSlot = centerSlot + slot.slotOffset
        const offset = virtualSlot - currentPos
        const itemIndex = wrapIndex(virtualSlot, count)

        slot.mesh.position.x = offset * cardSpacing
        slot.mesh.position.z = -Math.abs(offset)

        const uniforms = slot.mesh.material.uniforms
        uniforms.uTexture.value = textures[itemIndex] ?? null
        uniforms.uCardSize.value = cardSize
        uniforms.uOffset.value = offset
        uniforms.uVelocity.value = velocity
        uniforms.uIsDark.value = isDarkRef.current ? 1.0 : 0.0
      }

      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(renderFrame)

    return () => {
      syncExternalIndexRef.current = null
      applyStepRef.current = null
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener("pointerdown", handlePointerDown)
      canvas.removeEventListener("pointermove", handlePointerMove)
      canvas.removeEventListener("pointerup", onPointerUp)
      canvas.removeEventListener("pointercancel", onPointerCancel)

      for (const slot of slots) {
        scene.remove(slot.mesh)
        slot.mesh.material.dispose()
      }
      geometry.dispose()
      for (const tex of textures) {
        tex.dispose()
      }
      renderer.dispose()
      if (canvas.parentNode === container) {
        container.removeChild(canvas)
      }
    }
  }, [items])

  if (fallbackMode) {
    const len = items.length
    const safeItem = items[wrapIndex(activeIndex, len)]
    const prevItem = len > 1 ? items[wrapIndex(activeIndex - 1, len)] : null
    const nextItem = len > 1 ? items[wrapIndex(activeIndex + 1, len)] : null

    return (
      <div className="h-[340px] sm:h-[400px] lg:h-[430px] w-full flex items-center justify-center gap-4 px-4 overflow-hidden">
        {prevItem && (
          <button
            type="button"
            onClick={() => onActiveIndexChange(wrapIndex(activeIndex - 1, len))}
            className="hidden md:flex w-52 h-52 rounded-[28px] bg-[#141517] border border-white/10 p-3 opacity-60 hover:opacity-85 transition-opacity shrink-0 flex-col justify-between text-left"
          >
            <div className="rounded-2xl overflow-hidden bg-[#F7F7F4] h-32 p-2">
              <LazyImage
                src={prevItem.image}
                alt={prevItem.title}
                width={320}
                height={200}
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-mono text-[11px] text-[#F5F5F2] truncate">{prevItem.title}</span>
          </button>
        )}

        {safeItem && (
          <button
            type="button"
            onClick={() => onSelectItem(safeItem)}
            className="w-72 h-72 sm:w-80 sm:h-80 rounded-[34px] bg-[#141517] border border-white/15 p-4 flex flex-col justify-between text-left shadow-xl hover:scale-[1.01] transition-transform shrink-0"
          >
            <div className="rounded-2xl overflow-hidden bg-[#F7F7F4] h-44 sm:h-48 p-3">
              <LazyImage
                src={safeItem.image}
                alt={safeItem.title}
                width={480}
                height={320}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-mono text-[11px] text-[#4ADE80] mb-0.5">
                {safeItem.eyebrow}
              </div>
              <div className="font-semibold text-base text-[#F5F5F2] truncate">{safeItem.title}</div>
            </div>
          </button>
        )}

        {nextItem && (
          <button
            type="button"
            onClick={() => onActiveIndexChange(wrapIndex(activeIndex + 1, len))}
            className="hidden md:flex w-52 h-52 rounded-[28px] bg-[#141517] border border-white/10 p-3 opacity-60 hover:opacity-85 transition-opacity shrink-0 flex-col justify-between text-left"
          >
            <div className="rounded-2xl overflow-hidden bg-[#F7F7F4] h-32 p-2">
              <LazyImage
                src={nextItem.image}
                alt={nextItem.title}
                width={320}
                height={200}
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-mono text-[11px] text-[#F5F5F2] truncate">{nextItem.title}</span>
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={ariaLabel}
      className="h-[340px] sm:h-[400px] lg:h-[430px] w-full relative overflow-hidden"
    />
  )
}

export function LiquidGlassCarousel({
  projects,
  activeIndex,
  stepRequest,
  onActiveIndexChange,
  onSelectProject,
  isDark,
}: LiquidGlassCarouselProps) {
  const items = useMemo<LiquidGlassCardItem[]>(
    () =>
      projects.map((p) => ({
        id: p.slug,
        eyebrow: p.architectureTag,
        title: p.title,
        image: p.image,
        tags: p.tech,
        statusLabel: "LIVE",
        ctaHint: "CLICK TO INSPECT TOPOLOGY ->",
        imagePadding: 18,
      })),
    [projects],
  )

  return (
    <LiquidGlassCardCarousel
      items={items}
      activeIndex={activeIndex}
      stepRequest={stepRequest}
      onActiveIndexChange={onActiveIndexChange}
      onSelectItem={(selected) => {
        const match = projects.find((p) => p.slug === selected.id)
        if (match) onSelectProject(match)
      }}
      isDark={isDark}
      ariaLabel="Interactive Three.js liquid chromatic project showcase"
    />
  )
}
