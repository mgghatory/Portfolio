"use client"

import React from "react"
import { motion } from "motion/react"
import { useBoop, type BoopConfig } from "@/hooks/use-boop"

interface BoopProps extends BoopConfig {
  children: React.ReactNode
  className?: string
}

export function Boop({ children, className = "", ...boopConfig }: BoopProps) {
  const { animate, trigger } = useBoop(boopConfig)

  return (
    <motion.span
      onMouseEnter={trigger}
      animate={animate}
      transition={{ type: "spring", stiffness: 360, damping: 14 }}
      className={`inline-flex items-center justify-center ${className}`}
    >
      {children}
    </motion.span>
  )
}
