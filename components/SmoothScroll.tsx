"use client"

export function scrollToTarget(target: string | number) {
  if (typeof window === "undefined") return
  const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth"

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior })
    return
  }

  const el = document.querySelector(target)
  el?.scrollIntoView({ behavior })
}

export default function SmoothScroll() {
  return null
}
