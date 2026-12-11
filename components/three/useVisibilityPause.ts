"use client"

import { useEffect, useState, type RefObject } from "react"

interface UseVisibilityPauseOptions {
  aboveTheFold?: boolean
  rootMargin?: string
}

/**
 * Conserves GPU/CPU by pausing WebGL rendering when the container is off-screen
 * or when the browser tab is hidden.
 * Uses `contentvisibilityautostatechange` for below-the-fold containers with
 * `content-visibility: auto`, and falls back to `IntersectionObserver`.
 */
export function useVisibilityPause(
  ref: RefObject<HTMLElement | null>,
  { aboveTheFold = false, rootMargin = "200px" }: UseVisibilityPauseOptions = {},
) {
  const [isIntersecting, setIsIntersecting] = useState(aboveTheFold)
  const [isContentVisible, setIsContentVisible] = useState(true)
  const [isTabActive, setIsTabActive] = useState(true)

  useEffect(() => {
    const handleTabChange = () => {
      setIsTabActive(document.visibilityState === "visible")
    }
    handleTabChange()
    document.addEventListener("visibilitychange", handleTabChange)
    return () => document.removeEventListener("visibilitychange", handleTabChange)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const supportsContentVisibility =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("content-visibility", "auto")

    const onContentVisibilityChange = (event: Event) => {
      const cvEvent = event as Event & { skipped?: boolean }
      if (typeof cvEvent.skipped === "boolean") {
        setIsContentVisible(!cvEvent.skipped)
      }
    }

    if (!aboveTheFold && supportsContentVisibility) {
      el.addEventListener("contentvisibilityautostatechange", onContentVisibilityChange)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsIntersecting(entry.isIntersecting)
        }
      },
      { rootMargin, threshold: 0.01 },
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      if (!aboveTheFold && supportsContentVisibility) {
        el.removeEventListener("contentvisibilityautostatechange", onContentVisibilityChange)
      }
    }
  }, [ref, aboveTheFold, rootMargin])

  return {
    isVisible: isTabActive && isIntersecting && isContentVisible,
  }
}
