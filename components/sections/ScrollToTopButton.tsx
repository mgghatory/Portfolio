"use client"

import { ArrowUp } from "lucide-react"
import { scrollToTarget } from "@/components/SmoothScroll"

export function ScrollToTopButton() {
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(0)}
      aria-label="Scroll to top"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-600/25 hover:scale-105 active:scale-95 transition-transform focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  )
}
