"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { useUiSound } from "@/components/SoundProvider"
import { cn } from "@/lib/utils"

const liquidMetalSizeVariants = cva(
  "relative z-10 inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap rounded-[7.5px] liquid-metal-glass focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      size: {
        sm: "h-7 px-3 text-xs font-mono",
        md: "h-9 px-4 text-sm",
        lg: "h-10 px-5 text-sm",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
)

export interface LiquidMetalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof liquidMetalSizeVariants> {
  asChild?: boolean
  wrapperClassName?: string
}

export const LiquidMetalButton = React.forwardRef<
  HTMLButtonElement,
  LiquidMetalButtonProps
>(
  (
    {
      className,
      wrapperClassName,
      size = "md",
      asChild = false,
      disabled,
      children,
      type = "button",
      onClick,
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref,
  ) => {
    const { playGlassTap } = useUiSound()
    const [glint, setGlint] = React.useState<{ x: number; y: number } | null>(null)
    const Comp = asChild ? Slot : "button"

    const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      playGlassTap()
      onClick?.(e)
    }

    const handlePointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setGlint({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        })
      }
      onPointerMove?.(e as unknown as React.PointerEvent<HTMLButtonElement>)
    }

    const handlePointerLeave = (e: React.PointerEvent<HTMLSpanElement>) => {
      setGlint(null)
      onPointerLeave?.(e as unknown as React.PointerEvent<HTMLButtonElement>)
    }

    return (
      <span
        data-metal="true"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn(
          "group relative inline-flex items-center justify-center rounded-[10px] p-[2.5px] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.3)] transition-transform duration-200 hover:-translate-y-px active:translate-y-0 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--ring)] has-[:focus-visible]:outline-offset-[3px]",
          disabled && "opacity-60 pointer-events-none",
          wrapperClassName,
        )}
      >
        {/* Soft chromatic halo behind button */}
        <span aria-hidden="true" className="liquid-metal-halo" />

        {/* Clipped spinning prismatic chrome ring */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-[10px] overflow-hidden ring-1 ring-black/10 dark:ring-white/20"
        >
          <span className="liquid-metal-ring" />
          {glint && (
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(circle 54px at ${glint.x}% ${glint.y}%, rgba(255,255,255,0.75), transparent 72%)`,
              }}
            />
          )}
        </span>

        {/* Frosted pearl inner glass surface */}
        <Comp
          ref={ref}
          type={asChild ? undefined : type}
          disabled={disabled}
          onClick={handleButtonClick}
          className={cn(liquidMetalSizeVariants({ size }), className)}
          {...props}
        >
          {children}
        </Comp>
      </span>
    )
  },
)
LiquidMetalButton.displayName = "LiquidMetalButton"
