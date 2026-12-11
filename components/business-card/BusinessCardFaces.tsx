"use client"

import { QRCodeSVG } from "qrcode.react"
import { Cloud, Globe, Mail, MapPin, ShieldCheck, Terminal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { PROFILE } from "@/data/portfolio"
import { cn } from "@/lib/utils"

const CORE_STACK = ["Kubernetes", "AWS · Azure", "Terraform", "ArgoCD"]

function formatHostPath(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

interface CardFaceProps {
  compact?: boolean
  className?: string
}

export function BusinessCardFront({ compact = false, className }: CardFaceProps) {
  return (
    <div
      className={cn(
        "relative w-full h-full rounded-2xl border border-border bg-card text-card-foreground overflow-hidden flex flex-col justify-between select-none",
        compact ? "p-6" : "p-4 sm:p-6",
        className,
      )}
    >
      {/* Subtle obsidian/engineering dot-matrix background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.14] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, hsl(var(--muted-foreground)) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Subtle corner glow accent */}
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none opacity-15 dark:opacity-20 blur-2xl bg-primary"
      />

      {/* Top Row: Monogram + Availability Status */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={cn(
              "flex items-center justify-center rounded-lg bg-primary text-primary-foreground font-mono font-bold border border-primary/40 shrink-0",
              compact ? "w-9 h-9 text-xs" : "w-8 h-8 sm:w-9 sm:h-9 text-[11px] sm:text-xs",
            )}
          >
            {PROFILE.initials}
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] sm:text-[11px] text-muted-foreground truncate">
              ~/infra-pass
            </div>
            <div className="font-mono text-[10px] sm:text-[11px] text-primary font-semibold truncate">
              {PROFILE.cloudRegion}
            </div>
          </div>
        </div>

        <Badge
          variant="outline"
          className={cn(
            "font-mono gap-1.5 bg-background/75 shrink-0",
            compact ? "text-[11px] px-2.5 py-0.5" : "text-[10px] sm:text-[11px] px-2 sm:px-2.5 py-0.5",
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate max-w-[140px] sm:max-w-none">Available</span>
        </Badge>
      </div>

      {/* Center: Name & Infrastructure Engineering Role */}
      <div className="relative z-10 my-auto py-1">
        <h3
          className={cn(
            "font-black tracking-tight text-foreground leading-tight",
            compact ? "text-2xl" : "text-lg sm:text-2xl",
          )}
        >
          {PROFILE.name}
        </h3>
        <p
          className={cn(
            "font-mono text-primary font-medium mt-0.5 sm:mt-1 truncate",
            compact ? "text-xs" : "text-[11px] sm:text-xs",
          )}
        >
          {PROFILE.role}
        </p>
      </div>

      {/* Bottom: Core Stack Badges + Region Metadata */}
      <div className="relative z-10 space-y-2 sm:space-y-2.5">
        <div className="flex flex-wrap gap-1 sm:gap-1.5">
          {CORE_STACK.map((item) => (
            <Badge
              key={item}
              variant="secondary"
              className={cn(
                "font-mono border border-border/80 bg-muted/70",
                compact ? "text-[11px] px-2 py-0.5" : "text-[9.5px] sm:text-[11px] px-1.5 sm:px-2 py-0 sm:py-0.5",
              )}
            >
              {item}
            </Badge>
          ))}
        </div>

        <Separator />

        <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-muted-foreground min-w-0">
          <span className="inline-flex items-center gap-1 shrink-0">
            <MapPin className="h-3 w-3 text-primary shrink-0" />
            <span>{PROFILE.location}</span>
          </span>
          <span className="inline-flex items-center gap-1 min-w-0">
            <Cloud className="h-3 w-3 text-primary shrink-0" />
            <span className="truncate">{formatHostPath(PROFILE.siteUrl)}</span>
          </span>
        </div>
      </div>
    </div>
  )
}

export function BusinessCardBack({ compact = false, className }: CardFaceProps) {
  return (
    <div
      className={cn(
        "relative w-full h-full rounded-2xl border border-border bg-card text-card-foreground overflow-hidden flex flex-col justify-between select-none",
        compact ? "p-6" : "p-4 sm:p-6",
        className,
      )}
    >
      {/* Subtle architectural grid background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.06] dark:opacity-[0.09]"
        style={{
          backgroundImage:
            "linear-gradient(to right, hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--foreground)) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Top Strip */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] text-muted-foreground">
          <Terminal className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="font-semibold text-foreground">{PROFILE.name}</span>
          <span className="hidden sm:inline opacity-50">·</span>
          <span className="hidden sm:inline">VERIFIED PASS</span>
        </div>
        <Badge
          variant="outline"
          className="font-mono text-[10px] gap-1 bg-background/70 shrink-0"
        >
          <ShieldCheck className="h-3 w-3 text-emerald-500" />
          <span>{PROFILE.cloudRegion}</span>
        </Badge>
      </div>

      {/* Main Content: Contact Matrix + Scannable QR Code */}
      <div className="relative z-10 flex items-center justify-between gap-3 sm:gap-5 my-auto">
        <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2 font-mono">
          <div>
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted-foreground">
              Direct Email
            </div>
            <div className="text-[11px] sm:text-xs font-semibold text-foreground flex items-center gap-1.5 truncate">
              <Mail className="h-3 w-3 text-primary shrink-0" />
              <span className="truncate">{PROFILE.email}</span>
            </div>
          </div>

          <div>
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted-foreground">
              GitHub &amp; LinkedIn
            </div>
            <div className="text-[10px] sm:text-[11px] text-foreground/90 truncate">
              {formatHostPath(PROFILE.github)}
            </div>
            <div className="text-[10px] sm:text-[11px] text-foreground/90 truncate">
              {formatHostPath(PROFILE.linkedin)}
            </div>
          </div>

          <div>
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted-foreground">
              Live Portfolio
            </div>
            <div className="text-[10px] sm:text-[11px] text-primary flex items-center gap-1 truncate">
              <Globe className="h-3 w-3 shrink-0" />
              <span className="truncate">{formatHostPath(PROFILE.siteUrl)}</span>
            </div>
          </div>
        </div>

        {/* High-Contrast Scannable QR Quiet Zone */}
        <div className="shrink-0 flex flex-col items-center gap-1">
          <div className="bg-white p-1.5 sm:p-2 rounded-lg border border-border shadow-xs">
            <QRCodeSVG
              value={PROFILE.siteUrl}
              size={compact ? 92 : 76}
              level="M"
              bgColor="#ffffff"
              fgColor="#090d16"
              className={compact ? undefined : "w-[72px] h-[72px] sm:w-[92px] sm:h-[92px]"}
            />
          </div>
          <span className="font-mono text-[9px] text-muted-foreground">
            SCAN PORTFOLIO
          </span>
        </div>
      </div>

      {/* Bottom Serial / Verification Footer */}
      <div className="relative z-10 space-y-1.5">
        <Separator />
        <div className="flex items-center justify-between text-[9.5px] sm:text-[10px] font-mono text-muted-foreground">
          <span>ID: MG-DEVOPS-2026</span>
          <span>{PROFILE.location}</span>
        </div>
      </div>
    </div>
  )
}
