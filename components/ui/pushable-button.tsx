"use client"

import React from "react"
import { cn } from "@/lib/utils"

type PushableVariant = "primary" | "danger" | "emerald"

interface PushableButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PushableVariant
  children: React.ReactNode
  fullWidth?: boolean
}

const VARIANT_STYLES: Record<
  PushableVariant,
  { edge: string; front: string }
> = {
  primary: {
    edge: "bg-gradient-to-r from-indigo-950 via-indigo-900 to-blue-900",
    front:
      "bg-gradient-to-r from-indigo-600 to-blue-600 text-white border border-indigo-400/35",
  },
  danger: {
    edge: "bg-gradient-to-r from-red-950 via-red-800 to-rose-900",
    front:
      "bg-gradient-to-r from-red-600 to-rose-500 text-white border border-rose-300/30",
  },
  emerald: {
    edge: "bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-900",
    front:
      "bg-gradient-to-r from-emerald-600 to-teal-500 text-white border border-emerald-300/30",
  },
}

export function PushableButton({
  variant = "primary",
  children,
  className = "",
  fullWidth = false,
  disabled,
  type = "button",
  ...props
}: PushableButtonProps) {
  const styles = VARIANT_STYLES[variant]

  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "group relative inline-block border-none bg-transparent p-0 cursor-pointer select-none outline-offset-4 transition-[filter] duration-200 hover:brightness-110 disabled:opacity-65 disabled:cursor-not-allowed",
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {/* Ambient shadow plate */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-xl bg-black/25 dark:bg-black/50 translate-y-[2px] transition-transform duration-300 ease-out group-hover:translate-y-[4px] group-active:translate-y-[1px] group-disabled:translate-y-[1px]"
      />
      {/* Extruded 3D bottom edge */}
      <span
        aria-hidden="true"
        className={cn("absolute inset-0 rounded-xl", styles.edge)}
      />
      {/* Interactive top face */}
      <span
        className={cn(
          "relative flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold -translate-y-[4px] transition-transform duration-200 ease-out group-hover:-translate-y-[6px] group-active:-translate-y-[2px] group-disabled:-translate-y-[2px]",
          styles.front,
        )}
      >
        {children}
      </span>
    </button>
  )
}
