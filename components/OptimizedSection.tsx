"use client"

import { memo, type ReactNode } from "react"
import { motion } from "motion/react"

interface OptimizedSectionProps {
  children: ReactNode
  className?: string
  id?: string
  deferred?: boolean
}

export const OptimizedSection = memo(function OptimizedSection({
  children,
  className = "",
  id,
  deferred = true,
}: OptimizedSectionProps) {
  return (
    <motion.section
      id={id}
      className={`${deferred ? "deferred-section" : ""} ${className}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  )
})
