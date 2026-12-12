"use client"

import React, { useState } from "react"
import {
  ChevronRight,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  Settings2,
} from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AiCodeBlock } from "@/components/ai-elements/code-block"
import { cn } from "@/lib/utils"

export interface AiFileTreeNode {
  path: string
  name: string
  type: "folder" | "file"
  badge?: string
  summary?: string
  snippet?: string
  language?: string
  defaultOpen?: boolean
  children?: AiFileTreeNode[]
}

function findFirstFile(nodes: AiFileTreeNode[]): AiFileTreeNode | undefined {
  for (const node of nodes) {
    if (node.type === "file") return node
    if (node.children) {
      const hit = findFirstFile(node.children)
      if (hit) return hit
    }
  }
  return undefined
}

function findFileByPath(nodes: AiFileTreeNode[], path: string): AiFileTreeNode | undefined {
  for (const node of nodes) {
    if (node.type === "file" && node.path === path) return node
    if (node.children) {
      const hit = findFileByPath(node.children, path)
      if (hit) return hit
    }
  }
  return undefined
}

function FileTypeIcon({ name }: { name: string }) {
  const lower = name.toLowerCase()
  if (lower.endsWith(".json")) return <FileJson className="h-3.5 w-3.5 text-amber-500 shrink-0" />
  if (lower.endsWith(".md") || lower.endsWith(".mdx") || lower.endsWith(".txt")) {
    return <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
  }
  if (lower.includes("dockerfile") || lower.endsWith(".yml") || lower.endsWith(".yaml")) {
    return <Settings2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
  }
  return <FileCode2 className="h-3.5 w-3.5 text-primary shrink-0" />
}

function TreeBranch({
  node,
  depth,
  selectedPath,
  onSelect,
}: {
  node: AiFileTreeNode
  depth: number
  selectedPath: string
  onSelect: (file: AiFileTreeNode) => void
}) {
  const [open, setOpen] = useState(node.defaultOpen ?? depth < 2)

  if (node.type === "folder") {
    return (
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger
          type="button"
          className="w-full flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-mono text-foreground/90 hover:bg-accent/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
        >
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 shrink-0",
              open && "rotate-90",
            )}
          />
          {open ? (
            <FolderOpen className="h-3.5 w-3.5 text-primary shrink-0" />
          ) : (
            <Folder className="h-3.5 w-3.5 text-primary/80 shrink-0" />
          )}
          <span className="truncate">{node.name}</span>
          {node.badge && (
            <Badge
              variant="secondary"
              className="ml-auto font-mono text-[9.5px] px-1.5 py-0 h-4"
            >
              {node.badge}
            </Badge>
          )}
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-0.5">
          {node.children?.map((child) => (
            <TreeBranch
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
            />
          ))}
        </CollapsibleContent>
      </Collapsible>
    )
  }

  const isSelected = selectedPath === node.path

  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      className={cn(
        "w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-mono transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isSelected
          ? "bg-primary/15 text-foreground border border-primary/30"
          : "text-muted-foreground hover:text-foreground hover:bg-accent/50 border border-transparent",
      )}
      style={{ paddingLeft: `${depth * 14 + 24}px` }}
    >
      <FileTypeIcon name={node.name} />
      <span className="truncate">{node.name}</span>
      {node.badge && (
        <Badge
          variant="outline"
          className="ml-auto font-mono text-[9.5px] px-1.5 py-0 h-4 shrink-0"
        >
          {node.badge}
        </Badge>
      )}
    </button>
  )
}

interface AiFileTreeProps {
  nodes: AiFileTreeNode[]
  title?: string
  className?: string
}

export function AiFileTree({
  nodes,
  title = "repository-blueprint",
  className,
}: AiFileTreeProps) {
  const firstFile = findFirstFile(nodes)
  const [selectedPath, setSelectedPath] = useState(firstFile?.path ?? "")
  const selectedFile = findFileByPath(nodes, selectedPath) ?? firstFile

  return (
    <div className={cn("grid md:grid-cols-[0.9fr_1.1fr] gap-4 items-start", className)}>
      <div className="relative overflow-hidden rounded-2xl border liquid-glass p-2.5">
        <div className="px-2 pb-2 mb-2 border-b border-border/70 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
          <Badge variant="secondary" className="font-mono text-[10px]">
            Tree
          </Badge>
        </div>

        <ScrollArea className="h-[230px] pr-2">
          <div className="space-y-0.5">
            {nodes.map((node) => (
              <TreeBranch
                key={node.path}
                node={node}
                depth={0}
                selectedPath={selectedPath}
                onSelect={(file) => setSelectedPath(file.path)}
              />
            ))}
          </div>
        </ScrollArea>
      </div>

      {selectedFile ? (
        <div className="space-y-2.5 min-w-0">
          {selectedFile.summary && (
            <div className="rounded-xl border liquid-glass-pill px-3.5 py-2.5 text-xs text-muted-foreground">
              <span className="font-mono text-primary mr-1.5">{selectedFile.path}:</span>
              {selectedFile.summary}
            </div>
          )}
          <AiCodeBlock
            filename={selectedFile.path}
            language={selectedFile.language ?? "yaml"}
            code={
              selectedFile.snippet ??
              `# ${selectedFile.path}\n# Stack component manifest`
            }
            maxHeightClassName="max-h-[210px]"
          />
        </div>
      ) : null}
    </div>
  )
}
