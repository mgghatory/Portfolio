"use client"

import { ArrowUp } from "lucide-react"
import { scrollToTarget } from "@/components/SmoothScroll"

export function ScrollToTopButton() {
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(0)}
      aria-label="Scroll to top"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 w-11 h-11 sm:w-12 sm:h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg border border-primary/40 hover:scale-105 active:scale-95 transition-transform focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  )
}
