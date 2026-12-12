"use client"

import Link from "next/link"
import { ArrowUpRight, IdCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { PlayfulBusinessCard } from "@/components/business-card/PlayfulBusinessCard"
import { PROFILE } from "@/data/portfolio"

interface BusinessCardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BusinessCardDialog({
  open,
  onOpenChange,
}: BusinessCardDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] sm:max-w-2xl p-4 sm:p-6 overflow-x-hidden liquid-glass-elevated border">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="flex items-center gap-2 font-bold">
            <IdCard className="h-4 w-4 text-primary shrink-0" />
            <span>Digital Business Card</span>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            {PROFILE.name} — Drag to rotate, click to flip, or export a 3x PNG.
          </DialogDescription>
        </DialogHeader>

        <div className="py-2 min-w-0 w-full">
          <PlayfulBusinessCard />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border text-xs font-mono">
          <span className="text-muted-foreground truncate">Shareable route: /card</span>
          <Button variant="ghost" size="sm" className="h-7 px-2 font-mono text-xs gap-1" asChild>
            <Link href="/card" onClick={() => onOpenChange(false)}>
              <span>Open /card</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
