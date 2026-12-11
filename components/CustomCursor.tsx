"use client"

import React, { useEffect, useState } from "react"
import { motion, useMotionValue, useSpring, AnimatePresence, useReducedMotion } from "motion/react"

export function CustomCursor() {
  const shouldReduceMotion = useReducedMotion()
  const [isHovered, setIsHovered] = useState(false)
  const [cursorText, setCursorText] = useState("")
  const [isVisible, setIsVisible] = useState(false)
  const [overCanvas, setOverCanvas] = useState(false)

  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)

  const springConfig = { damping: 26, stiffness: 420, mass: 0.45 }
  const cursorXSpring = useSpring(cursorX, springConfig)
  const cursorYSpring = useSpring(cursorY, springConfig)

  useEffect(() => {
    if (shouldReduceMotion) return
    const isFinePointer = window.matchMedia("(pointer: fine)").matches
    if (!isFinePointer) return

    document.body.classList.add("custom-cursor-active")

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
      if (!isVisible) setIsVisible(true)
    }

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return

      if (target.tagName.toLowerCase() === "canvas") {
        setOverCanvas(true)
        setCursorText("")
        setIsHovered(false)
        return
      }
      setOverCanvas(false)

      const textAttr =
        target.getAttribute("data-cursor") ||
        target.closest("[data-cursor]")?.getAttribute("data-cursor")

      if (textAttr) {
        setCursorText(textAttr)
        setIsHovered(true)
      } else if (
        target.tagName.toLowerCase() === "a" ||
        target.tagName.toLowerCase() === "button" ||
        target.closest("a") ||
        target.closest("button")
      ) {
        setCursorText("")
        setIsHovered(true)
      } else {
        setCursorText("")
        setIsHovered(false)
      }
    }

    window.addEventListener("mousemove", moveCursor, { passive: true })
    window.addEventListener("mouseover", handleMouseOver, { passive: true })

    return () => {
      document.body.classList.remove("custom-cursor-active")
      window.removeEventListener("mousemove", moveCursor)
      window.removeEventListener("mouseover", handleMouseOver)
    }
  }, [cursorX, cursorY, isVisible, shouldReduceMotion])

  if (shouldReduceMotion || !isVisible || overCanvas) return null

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 flex items-center justify-center font-bold text-xs pointer-events-none z-[9999] mix-blend-difference overflow-hidden text-black"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: cursorText ? 64 : isHovered ? 44 : 28,
          height: cursorText ? 64 : isHovered ? 44 : 28,
          borderRadius: "50%",
          border: cursorText
            ? "none"
            : isHovered
              ? "1.5px solid rgba(255,255,255,0.95)"
              : "1px solid rgba(255,255,255,0.5)",
          backgroundColor: cursorText
            ? "rgba(255,255,255,1)"
            : isHovered
              ? "rgba(255,255,255,0.12)"
              : "transparent",
        }}
      >
        <AnimatePresence>
          {cursorText && (
            <motion.span
              key="cursor-text"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
            >
              {cursorText}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-white rounded-full pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: cursorX,
          y: cursorY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: cursorText ? 0 : 1,
        }}
      />
    </>
  )
}
