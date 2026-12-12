"use client"

import React, { useId, useMemo, useState } from "react"
import {
  Activity,
  ArrowRight,
  Cloud,
  Container,
  Database,
  GitBranch,
  Globe,
  Layers,
  Lock,
  Maximize2,
  Server,
  Shield,
  Terminal,
  Workflow,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  LAYER_META,
  type ArchitectureEdge,
  type ArchitectureIconKey,
  type ArchitectureLayer,
  type ArchitectureNode,
  type ProjectArchitecture,
} from "@/data/architectures"

const NODE_W = 176
const NODE_H = 68

const ICON_MAP: Record<
  ArchitectureIconKey,
  React.ComponentType<{ className?: string; size?: number }>
> = {
  globe: Globe,
  shield: Shield,
  server: Server,
  container: Container,
  gitBranch: GitBranch,
  database: Database,
  activity: Activity,
  workflow: Workflow,
  layers: Layers,
  cloud: Cloud,
  lock: Lock,
  terminal: Terminal,
}

interface ArchitectureDiagramProps {
  architecture: ProjectArchitecture
  title?: string
  allowFullscreen?: boolean
  initialViewId?: string
}

function computeEdgeGeometry(from: ArchitectureNode, to: ArchitectureNode) {
  const fromCx = from.x + NODE_W / 2
  const fromCy = from.y + NODE_H / 2
  const toCx = to.x + NODE_W / 2
  const toCy = to.y + NODE_H / 2
  const dx = toCx - fromCx
  const dy = toCy - fromCy

  let x1: number
  let y1: number
  let x2: number
  let y2: number
  let path: string

  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx >= 0) {
      x1 = from.x + NODE_W
      y1 = fromCy
      x2 = to.x - 4
      y2 = toCy
    } else {
      x1 = from.x
      y1 = fromCy
      x2 = to.x + NODE_W + 4
      y2 = toCy
    }
    const c = Math.max(28, Math.abs(x2 - x1) * 0.45)
    const dir = dx >= 0 ? 1 : -1
    path = `M ${x1} ${y1} C ${x1 + c * dir} ${y1}, ${x2 - c * dir} ${y2}, ${x2} ${y2}`
  } else {
    if (dy >= 0) {
      x1 = fromCx
      y1 = from.y + NODE_H
      x2 = toCx
      y2 = to.y - 4
    } else {
      x1 = fromCx
      y1 = from.y
      x2 = toCx
      y2 = to.y + NODE_H + 4
    }
    const c = Math.max(24, Math.abs(y2 - y1) * 0.45)
    const dir = dy >= 0 ? 1 : -1
    path = `M ${x1} ${y1} C ${x1} ${y1 + c * dir}, ${x2} ${y2 - c * dir}, ${x2} ${y2}`
  }

  return {
    path,
    midX: (x1 + x2) / 2,
    midY: (y1 + y2) / 2,
  }
}

export function ArchitectureDiagram({
  architecture,
  title,
  allowFullscreen = true,
  initialViewId,
}: ArchitectureDiagramProps) {
  const uid = useId().replace(/:/g, "")
  const defaultView =
    architecture.views.find((v) => v.id === initialViewId) ?? architecture.views[0]

  const [activeViewId, setActiveViewId] = useState<string>(defaultView?.id ?? "")
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    defaultView?.nodes[0]?.id ?? "",
  )
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [activeLayer, setActiveLayer] = useState<ArchitectureLayer | "all">("all")
  const [fullscreenOpen, setFullscreenOpen] = useState(false)

  const activeView = useMemo(
    () =>
      architecture.views.find((v) => v.id === activeViewId) ?? architecture.views[0],
    [architecture.views, activeViewId],
  )

  const nodeMap = useMemo(() => {
    const map = new Map<string, ArchitectureNode>()
    activeView?.nodes.forEach((n) => map.set(n.id, n))
    return map
  }, [activeView])

  const viewLayers = useMemo(() => {
    const seen = new Set<ArchitectureLayer>()
    activeView?.nodes.forEach((n) => seen.add(n.layer))
    return Array.from(seen)
  }, [activeView])

  const inspectedNode = useMemo(() => {
    const targetId = hoveredNodeId ?? selectedNodeId
    return nodeMap.get(targetId) ?? activeView?.nodes[0] ?? null
  }, [hoveredNodeId, selectedNodeId, nodeMap, activeView])

  const focusNodeId = hoveredNodeId ?? selectedNodeId

  const connectedEdges = useMemo(() => {
    const set = new Set<string>()
    if (!activeView || !focusNodeId) return set
    activeView.edges.forEach((e) => {
      if (e.from === focusNodeId || e.to === focusNodeId) {
        set.add(e.id)
      }
    })
    return set
  }, [activeView, focusNodeId])

  const connectedNodeIds = useMemo(() => {
    const set = new Set<string>()
    if (!activeView || !focusNodeId) return set
    set.add(focusNodeId)
    activeView.edges.forEach((e) => {
      if (e.from === focusNodeId) set.add(e.to)
      if (e.to === focusNodeId) set.add(e.from)
    })
    return set
  }, [activeView, focusNodeId])

  const upstreamNodes = useMemo(() => {
    if (!activeView || !inspectedNode) return []
    return activeView.edges
      .filter((e) => e.to === inspectedNode.id)
      .map((e) => ({ edge: e, node: nodeMap.get(e.from) }))
      .filter((item): item is { edge: ArchitectureEdge; node: ArchitectureNode } =>
        Boolean(item.node),
      )
  }, [activeView, inspectedNode, nodeMap])

  const downstreamNodes = useMemo(() => {
    if (!activeView || !inspectedNode) return []
    return activeView.edges
      .filter((e) => e.from === inspectedNode.id)
      .map((e) => ({ edge: e, node: nodeMap.get(e.to) }))
      .filter((item): item is { edge: ArchitectureEdge; node: ArchitectureNode } =>
        Boolean(item.node),
      )
  }, [activeView, inspectedNode, nodeMap])

  const handleViewChange = (nextViewId: string) => {
    setActiveViewId(nextViewId)
    setActiveLayer("all")
    setHoveredNodeId(null)
    const nextView = architecture.views.find((v) => v.id === nextViewId)
    setSelectedNodeId(nextView?.nodes[0]?.id ?? "")
  }

  if (!activeView) return null

  const arrowId = `arch-arrow-${uid}`
  const arrowActiveId = `arch-arrow-active-${uid}`

  return (
    <div className="space-y-4 min-w-0 w-full">
      <Card className="liquid-glass overflow-hidden gap-0 py-0 min-w-0 w-full">
        <CardHeader className="p-3.5 sm:px-5 border-b border-border/70 bg-background/30 flex flex-col gap-3 space-y-0 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
            {architecture.views.length > 1 ? (
              <Tabs value={activeView.id} onValueChange={handleViewChange} className="min-w-0 max-w-full">
                <TabsList className="group-data-[orientation=horizontal]/tabs:h-auto flex-wrap justify-start">
                  {architecture.views.map((view) => (
                    <TabsTrigger
                      key={view.id}
                      value={view.id}
                      className="text-xs font-mono px-2.5 py-1 h-7"
                    >
                      {view.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            ) : (
              <Badge variant="outline" className="font-mono text-xs">
                {activeView.label}
              </Badge>
            )}

            <div className="flex items-center gap-1.5 ml-auto">
              <Badge variant="secondary" className="hidden sm:inline-flex font-mono text-[11px]">
                {activeView.nodes.length} nodes · {activeView.edges.length} flows
              </Badge>

              {allowFullscreen && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      aria-label="Expand architecture diagram"
                      onClick={() => setFullscreenOpen(true)}
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Expand fullscreen diagram</TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {activeView.description}
            </p>

            {/* Layer Filter Toggles */}
            <div className="flex flex-wrap items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant={activeLayer === "all" ? "secondary" : "ghost"}
                className="h-6 px-2 text-[11px] font-mono"
                onClick={() => setActiveLayer("all")}
              >
                All Layers
              </Button>
              {viewLayers.map((layer) => {
                const meta = LAYER_META[layer]
                const isSelected = activeLayer === layer
                return (
                  <Button
                    key={layer}
                    type="button"
                    size="sm"
                    variant={isSelected ? "secondary" : "ghost"}
                    className="h-6 px-2 text-[11px] font-mono gap-1.5"
                    onClick={() => setActiveLayer(isSelected ? "all" : layer)}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                    <span>{meta.shortLabel}</span>
                  </Button>
                )
              })}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 min-w-0">
          {/* Responsive SVG Topology Canvas */}
          <div className="w-full max-w-full min-w-0 overflow-x-auto bg-background/60 border-b border-border">
            <svg
              viewBox="0 0 1040 340"
              role="img"
              aria-label={`${title ?? architecture.projectSlug} — ${activeView.label}`}
              className="w-full min-w-[680px] h-auto block select-none"
            >
              <defs>
                <pattern
                  id={`arch-grid-${uid}`}
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="var(--border)"
                    strokeOpacity="0.55"
                    strokeWidth="0.75"
                  />
                </pattern>

                <marker
                  id={arrowId}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--muted-foreground)" />
                </marker>

                <marker
                  id={arrowActiveId}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-foreground)" />
                </marker>
              </defs>

              <rect width="1040" height="340" fill={`url(#arch-grid-${uid})`} />

              {/* Edges */}
              {activeView.edges.map((edge) => {
                const fromNode = nodeMap.get(edge.from)
                const toNode = nodeMap.get(edge.to)
                if (!fromNode || !toNode) return null

                const { path, midX, midY } = computeEdgeGeometry(fromNode, toNode)
                const isConnected = connectedEdges.has(edge.id)
                const matchesLayer =
                  activeLayer === "all" ||
                  fromNode.layer === activeLayer ||
                  toNode.layer === activeLayer

                const edgeOpacity = !matchesLayer ? 0.18 : isConnected ? 1 : 0.65
                const labelWidth = Math.max(66, edge.label.length * 6.4 + 14)

                return (
                  <g key={edge.id} style={{ opacity: edgeOpacity }}>
                    <path
                      d={path}
                      fill="none"
                      stroke={
                        isConnected
                          ? "var(--accent-foreground)"
                          : "var(--muted-foreground)"
                      }
                      strokeWidth={isConnected ? 2.2 : 1.5}
                      markerEnd={`url(#${isConnected ? arrowActiveId : arrowId})`}
                      className={edge.animated ? "arch-edge-animated" : undefined}
                    />
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x={-labelWidth / 2}
                        y={-10}
                        width={labelWidth}
                        height={20}
                        rx={6}
                        fill="var(--card)"
                        stroke={
                          isConnected ? "var(--accent-foreground)" : "var(--border)"
                        }
                        strokeWidth={1}
                      />
                      <text
                        x={0}
                        y={3.5}
                        textAnchor="middle"
                        fill={
                          isConnected
                            ? "var(--accent-foreground)"
                            : "var(--muted-foreground)"
                        }
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                        fontWeight={isConnected ? 600 : 500}
                      >
                        {edge.label}
                      </text>
                    </g>
                  </g>
                )
              })}

              {/* Interactive Nodes */}
              {activeView.nodes.map((node) => {
                const Icon = ICON_MAP[node.icon] ?? Server
                const isInspected = inspectedNode?.id === node.id
                const isNeighbor = connectedNodeIds.has(node.id)
                const matchesLayer =
                  activeLayer === "all" || node.layer === activeLayer

                const nodeOpacity = !matchesLayer ? 0.3 : isNeighbor ? 1 : 0.78

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Node: ${node.label}`}
                    aria-pressed={selectedNodeId === node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        setSelectedNodeId(node.id)
                      }
                    }}
                    className="cursor-pointer outline-none"
                    style={{ opacity: nodeOpacity }}
                  >
                    <rect
                      x={0}
                      y={0}
                      width={NODE_W}
                      height={NODE_H}
                      rx={10}
                      fill="var(--card)"
                      stroke={
                        isInspected
                          ? "var(--accent-foreground)"
                          : isNeighbor
                            ? "var(--ring)"
                            : "var(--border)"
                      }
                      strokeWidth={isInspected ? 2 : 1.25}
                    />

                    {/* Subtle icon container */}
                    <rect
                      x={10}
                      y={18}
                      width={32}
                      height={32}
                      rx={7}
                      fill="var(--muted)"
                      stroke="var(--border)"
                      strokeWidth={1}
                    />
                    <g transform="translate(18, 26)">
                      <Icon
                        size={16}
                        className={
                          isInspected
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-foreground/80"
                        }
                      />
                    </g>

                    <text
                      x={50}
                      y={30}
                      fill="var(--foreground)"
                      fontSize="11"
                      fontWeight={600}
                    >
                      {node.label}
                    </text>

                    <text
                      x={50}
                      y={46}
                      fill="var(--muted-foreground)"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                    >
                      {node.sublabel}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Mobile Stacked Node Selector */}
          <div className="sm:hidden p-3 border-b border-border bg-muted/20 min-w-0">
            <div className="text-[11px] font-mono text-muted-foreground mb-2">
              Tap a component to inspect:
            </div>
            <div className="grid grid-cols-2 gap-1.5 min-w-0">
              {activeView.nodes.map((node) => {
                const Icon = ICON_MAP[node.icon] ?? Server
                const isSelected = inspectedNode?.id === node.id
                return (
                  <Button
                    key={node.id}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="justify-start h-auto py-2 px-2.5 text-left gap-1.5 min-w-0 w-full"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-[11px] truncate">{node.label}</span>
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Node Inspector Panel */}
          {inspectedNode && (
            <div className="p-4 sm:p-5 bg-background/30 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {(() => {
                    const Icon = ICON_MAP[inspectedNode.icon] ?? Server
                    return (
                      <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                    )
                  })()}
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold leading-tight truncate">
                      {inspectedNode.label}
                    </h4>
                    <p className="text-xs font-mono text-muted-foreground truncate">
                      {inspectedNode.sublabel}
                    </p>
                  </div>
                </div>

                <Badge variant="outline" className="font-mono text-[11px] gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      LAYER_META[inspectedNode.layer].dotClass
                    }`}
                  />
                  {LAYER_META[inspectedNode.layer].label}
                </Badge>
              </div>

              <Separator className="mb-3" />

              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div className="sm:col-span-2 space-y-1">
                  <div className="font-mono uppercase tracking-wider text-[10px] text-muted-foreground">
                    Responsibility
                  </div>
                  <p className="text-foreground/90 leading-relaxed">
                    {inspectedNode.details.role}
                  </p>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="font-mono uppercase tracking-wider text-[10px] text-muted-foreground">
                      Protocol / Interface
                    </div>
                    <Badge variant="secondary" className="mt-1 font-mono text-[11px]">
                      {inspectedNode.details.protocol}
                    </Badge>
                  </div>
                  <div>
                    <div className="font-mono uppercase tracking-wider text-[10px] text-muted-foreground">
                      Engineering Note
                    </div>
                    <p className="text-muted-foreground leading-relaxed mt-0.5">
                      {inspectedNode.details.note}
                    </p>
                  </div>
                </div>
              </div>

              {(upstreamNodes.length > 0 || downstreamNodes.length > 0) && (
                <>
                  <Separator className="my-3" />
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {upstreamNodes.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          Upstream:
                        </span>
                        {upstreamNodes.map(({ node, edge }) => (
                          <Button
                            key={edge.id}
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-[11px] font-mono gap-1"
                            onClick={() => setSelectedNodeId(node.id)}
                          >
                            <span>{node.label}</span>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          </Button>
                        ))}
                      </div>
                    )}

                    {downstreamNodes.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          Downstream:
                        </span>
                        {downstreamNodes.map(({ node, edge }) => (
                          <Button
                            key={edge.id}
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-[11px] font-mono gap-1"
                            onClick={() => setSelectedNodeId(node.id)}
                          >
                            <ArrowRight className="h-3 w-3 text-primary" />
                            <span>{node.label}</span>
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expand-to-Fullscreen Dialog */}
      {allowFullscreen && (
        <Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
          <DialogContent className="w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] sm:max-w-5xl p-4 sm:p-6 overflow-x-hidden">
            <DialogHeader className="pr-8 min-w-0">
              <DialogTitle className="font-bold">
                {title ?? architecture.projectSlug} — System Topology
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm">
                {architecture.summary}
              </DialogDescription>
            </DialogHeader>
            <div className="max-h-[75vh] overflow-y-auto min-w-0 w-full">
              <ArchitectureDiagram
                architecture={architecture}
                title={title}
                allowFullscreen={false}
                initialViewId={activeView.id}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
