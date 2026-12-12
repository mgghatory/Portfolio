import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const liquidGlassVariants = cva("relative border text-card-foreground transition-all duration-300", {
  variants: {
    surface: {
      default: "liquid-glass rounded-2xl",
      elevated: "liquid-glass-elevated rounded-2xl",
      pill: "liquid-glass-pill rounded-full",
      subtle: "liquid-glass-pill rounded-2xl",
    },
    interactive: {
      true: "hover:border-primary/45 hover:-translate-y-0.5",
      false: "",
    },
  },
  defaultVariants: {
    surface: "default",
    interactive: false,
  },
})

export interface LiquidGlassSurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof liquidGlassVariants> {
  specular?: boolean
}

export function LiquidGlassCard({
  className,
  surface = "default",
  interactive = false,
  specular = true,
  children,
  ...props
}: LiquidGlassSurfaceProps) {
  return (
    <div
      className={cn(liquidGlassVariants({ surface, interactive }), className)}
      {...props}
    >
      {specular && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
        />
      )}
      {children}
    </div>
  )
}

export function LiquidGlassPill({
  className,
  interactive = false,
  specular = true,
  children,
  ...props
}: Omit<LiquidGlassSurfaceProps, "surface">) {
  return (
    <div
      className={cn(liquidGlassVariants({ surface: "pill", interactive }), className)}
      {...props}
    >
      {specular && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
        />
      )}
      {children}
    </div>
  )
}

export function LiquidGlassPanel({
  className,
  interactive = false,
  specular = true,
  children,
  ...props
}: Omit<LiquidGlassSurfaceProps, "surface">) {
  return (
    <div
      className={cn(liquidGlassVariants({ surface: "elevated", interactive }), className)}
      {...props}
    >
      {specular && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
        />
      )}
      {children}
    </div>
  )
}
