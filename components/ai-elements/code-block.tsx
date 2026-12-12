"use client"

import React, { useState } from "react"
import { toast } from "sonner"
import { Check, Copy, FileCode2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

interface AiCodeBlockProps {
  code: string
  filename?: string
  language?: string
  showLineNumbers?: boolean
  className?: string
  maxHeightClassName?: string
}

export function AiCodeBlock({
  code,
  filename,
  language = "yaml",
  showLineNumbers = true,
  className,
  maxHeightClassName = "max-h-72",
}: AiCodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const lines = code.trimEnd().split("\n")

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success("Code copied to clipboard")
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error("Unable to copy code")
    }
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border liquid-glass text-left",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
      />

      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-border/70 bg-background/45">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="font-mono text-xs font-medium text-foreground truncate">
            {filename ?? `snippet.${language}`}
          </span>
          <Badge variant="outline" className="font-mono text-[10px] px-1.5 py-0 h-5 uppercase">
            {language}
          </Badge>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleCopy}
              aria-label="Copy code block"
              className="h-7 w-7 rounded-lg"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">{copied ? "Copied!" : "Copy code"}</TooltipContent>
        </Tooltip>
      </div>

      <ScrollArea className={cn("w-full", maxHeightClassName)}>
        <div className="p-3.5 font-mono text-[11.5px] leading-relaxed overflow-x-auto">
          {lines.map((line, index) => (
            <div key={index} className="flex gap-3 min-w-max">
              {showLineNumbers && (
                <span
                  aria-hidden="true"
                  className="select-none w-5 text-right text-muted-foreground/50 shrink-0"
                >
                  {index + 1}
                </span>
              )}
              <span className="text-foreground/90 whitespace-pre">{line || " "}</span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
