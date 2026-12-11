"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import {
  Share2,
  Copy,
  Twitter,
  Linkedin,
  Mail,
  Check,
  Terminal,
  Zap,
  MessageCircle,
} from "lucide-react"

interface SharePopupProps {
  isOpen: boolean
  onClose: () => void
  title: string
  url: string
  excerpt?: string
}

export function SharePopup({ isOpen, onClose, title, url, excerpt }: SharePopupProps) {
  const [copied, setCopied] = useState(false)
  const [activeOption, setActiveOption] = useState<string | null>(null)

  const markSent = (name: string) => {
    setActiveOption(name)
    window.setTimeout(() => setActiveOption(null), 1800)
  }

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      // Clipboard fallback ignored
    }
  }

  const options = [
    {
      name: "X / Twitter",
      icon: Twitter,
      accent: "text-sky-500",
      onClick: () => {
        const text = `${title}${excerpt ? ` — ${excerpt}` : ""}`
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
          "_blank",
          "noopener,noreferrer",
        )
        markSent("X / Twitter")
      },
    },
    {
      name: "LinkedIn",
      icon: Linkedin,
      accent: "text-blue-500",
      onClick: () => {
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          "_blank",
          "noopener,noreferrer",
        )
        markSent("LinkedIn")
      },
    },
    {
      name: "WhatsApp",
      icon: MessageCircle,
      accent: "text-emerald-500",
      onClick: () => {
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`,
          "_blank",
          "noopener,noreferrer",
        )
        markSent("WhatsApp")
      },
    },
    {
      name: "Email",
      icon: Mail,
      accent: "text-indigo-500",
      onClick: () => {
        window.open(
          `mailto:?subject=${encodeURIComponent(`Read: ${title}`)}&body=${encodeURIComponent(`${title}\n${url}`)}`,
        )
        markSent("Email")
      },
    },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[94vw] max-w-md rounded-2xl border border-border bg-card/95 backdrop-blur-2xl p-6 shadow-2xl overscroll-contain">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5 text-cyan-500">
            <Share2 className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle className="text-lg font-bold">Share Insight</DialogTitle>
            <DialogDescription className="flex items-center gap-1.5 text-xs mt-0.5">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              Share this engineering note with your network
            </DialogDescription>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          {options.map((opt) => (
            <motion.button
              key={opt.name}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={opt.onClick}
              className="relative flex items-center gap-3 rounded-xl border border-border bg-muted/40 hover:bg-muted px-4 py-3 text-left transition-colors"
            >
              <opt.icon className={`h-4 w-4 ${opt.accent}`} />
              <span className="text-sm font-medium">{opt.name}</span>
              <AnimatePresence>
                {activeOption === opt.name && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1.5 -right-1.5 rounded-full bg-emerald-500 p-1 text-white"
                  >
                    <Check className="h-3 w-3" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2.5">
          <Terminal className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="flex-1 truncate font-mono text-xs text-muted-foreground">{url}</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCopyUrl}
            className="h-7 px-2.5 text-xs shrink-0"
          >
            {copied ? (
              <span className="flex items-center gap-1 text-emerald-500">
                <Check className="h-3.5 w-3.5" />
                Copied
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Copy className="h-3.5 w-3.5" />
                Copy
              </span>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
