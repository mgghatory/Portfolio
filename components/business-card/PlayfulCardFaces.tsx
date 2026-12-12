"use client"

import { QRCodeSVG } from "qrcode.react"
import { EXPERIENCES, PROFILE } from "@/data/portfolio"
import { cn } from "@/lib/utils"

function formatHostPath(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

interface PlayfulFaceProps {
  exportMode?: boolean
  themeMode?: "light" | "dark"
  className?: string
}

export function PlayfulCardFront({
  exportMode = false,
  themeMode = "light",
  className,
}: PlayfulFaceProps) {
  const isDark = themeMode === "dark"
  const latestRole = EXPERIENCES[0]?.position ?? PROFILE.role
  const orgLocation = EXPERIENCES[0]
    ? `${EXPERIENCES[0].company} • ${EXPERIENCES[0].location}`
    : PROFILE.location

  return (
    <div
      className={cn(
        "relative w-full h-full rounded-3xl overflow-hidden flex items-center justify-between select-none border transition-colors duration-300 bg-[#C7EBD1] text-[#134E2E]",
        isDark ? "border-[#1F6A42]" : "border-[#9ED8B0]",
        exportMode ? "p-8 gap-6" : "p-4 sm:p-7 gap-3 sm:gap-6",
        className,
      )}
    >
      {/* macOS Liquid Glass specular rim */}
      {!exportMode && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
        />
      )}

      {/* Organic Sage / Mint Wavy SVG Blob Shapes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 300"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <path
          d="M-30,65 C45,18 125,95 215,52 C295,14 385,78 510,28 L510,-20 L-30,-20 Z"
          fill="#B3E2C1"
          opacity="0.95"
        />
        <path
          d="M-20,255 C60,210 155,275 260,232 C345,196 420,245 505,212 L505,320 L-20,320 Z"
          fill="#9ED8B0"
          opacity="0.72"
        />
        <circle cx="390" cy="90" r="102" fill="#86EFAC" opacity="0.28" />
        <path
          d="M275,270 C310,205 390,190 455,235 C485,256 495,285 495,310 L260,310 Z"
          fill="#15803D"
          opacity="0.1"
        />
      </svg>

      {/* Left Column: Playful Display Typography & Role */}
      <div className="relative z-10 flex-1 min-w-0 h-full flex flex-col justify-between py-0.5">
        <div className="inline-flex items-center gap-1.5 w-fit rounded-full border border-[#134E2E]/20 bg-[#B3E2C1]/85 px-2.5 py-0.5 font-mono text-[10px] sm:text-[11px] font-semibold text-[#134E2E]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
          <span>{PROFILE.cloudRegion}</span>
        </div>

        <div className="my-auto py-1">
          <h3
            className={cn(
              "font-display font-extrabold tracking-tight text-[#134E2E] leading-[1.08]",
              exportMode ? "text-[1.95rem]" : "text-xl sm:text-[1.75rem]",
            )}
          >
            {PROFILE.name}
          </h3>
          <p
            className={cn(
              "font-semibold text-[#166534] mt-1 sm:mt-1.5 tracking-tight leading-snug",
              exportMode ? "text-base" : "text-xs sm:text-sm",
            )}
          >
            {latestRole}
          </p>
          <p
            className={cn(
              "font-mono text-[#134E2E]/80 mt-0.5 sm:mt-1 truncate",
              exportMode ? "text-xs" : "text-[10.5px] sm:text-xs",
            )}
          >
            {orgLocation}
          </p>
        </div>

        <div
          className={cn(
            "font-mono text-[#134E2E]/75 truncate",
            exportMode ? "text-[11px]" : "text-[10px] sm:text-[11px]",
          )}
        >
          {formatHostPath(PROFILE.siteUrl)}
        </div>
      </div>

      {/* Right Column: Clean Square Portrait Frame */}
      <div
        className={cn(
          "relative z-10 shrink-0 rounded-2xl border-2 border-white/85 bg-[#B3E2C1] overflow-hidden shadow-md",
          exportMode
            ? "w-[152px] h-[152px]"
            : "w-[92px] h-[92px] sm:w-[138px] sm:h-[138px]",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/profile.jpg"
          alt={PROFILE.name}
          className="w-full h-full object-cover object-top"
        />
      </div>
    </div>
  )
}

export function PlayfulCardBack({
  exportMode = false,
  className,
}: PlayfulFaceProps) {
  return (
    <div
      className={cn(
        "relative w-full h-full rounded-3xl overflow-hidden flex flex-col justify-between select-none border border-[#1B5E3A] bg-[#0D4429] text-[#C7EBD1] transition-colors duration-300",
        exportMode ? "p-8" : "p-4 sm:p-7",
        className,
      )}
    >
      {/* macOS Liquid Glass specular rim */}
      {!exportMode && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
      )}

      {/* Subtle Deep Forest Organic Contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 300"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <path
          d="M-25,70 C55,20 140,105 245,55 C340,10 420,80 510,35 L510,-20 L-25,-20 Z"
          fill="#134E2E"
          opacity="0.78"
        />
        <path
          d="M-20,255 C90,210 190,285 310,235 C390,200 455,245 505,220 L505,320 L-20,320 Z"
          fill="#09331E"
          opacity="0.88"
        />
        <circle cx="95" cy="215" r="78" fill="#15803D" opacity="0.24" />
      </svg>

      {/* Top Tag */}
      <div className="relative z-10 flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[#A7F3D0]">
        <span>{PROFILE.name.toUpperCase()}</span>
        <span>{PROFILE.email}</span>
      </div>

      {/* Centered Diagonal Hand-Drawn Brush Signature: "Jimmy" */}
      <div className="relative z-10 flex items-center justify-center my-auto">
        <svg
          viewBox="0 0 340 132"
          role="img"
          aria-label="Jimmy signature"
          className={cn(
            "-rotate-6 drop-shadow-sm",
            exportMode ? "w-[290px] h-auto" : "w-[205px] sm:w-[270px] h-auto",
          )}
        >
          {/* Top cap of J */}
          <path
            d="M42,30 C64,23 94,20 116,24"
            fill="none"
            stroke="#C7EBD1"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* J stem + sweeping loop into i, m, m, y */}
          <path
            d="M84,26 C81,56 79,88 64,104 C51,117 31,111 33,94 C35,78 58,72 86,66 C99,63 107,56 112,48 C109,62 108,74 115,76 C122,78 131,64 139,51 C138,63 138,74 140,76 C141,65 151,48 161,50 C168,51 168,66 168,75 C171,64 180,48 190,50 C197,51 196,67 199,74 C203,64 212,49 221,50 C228,51 227,66 229,74 C232,64 241,48 250,50 C257,51 255,68 260,74 C264,77 271,69 277,52 C276,65 279,74 286,72 C292,70 299,59 304,48 C299,78 294,104 280,115 C268,124 252,117 256,104 C261,91 285,84 314,74"
            fill="none"
            stroke="#C7EBD1"
            strokeWidth="7.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Playful dot over i */}
          <circle cx="117" cy="31" r="4.8" fill="#86EFAC" />
          {/* Brush flourish underline */}
          <path
            d="M96,95 C146,85 210,82 262,88"
            fill="none"
            stroke="#6EE7B7"
            strokeWidth="3.6"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      </div>

      {/* Subtle Monospace Footer */}
      <div className="relative z-10 flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[#A7F3D0]">
        <span className="truncate">{formatHostPath(PROFILE.siteUrl)}</span>
        <span className="shrink-0 ml-2">Cairo, EG</span>
      </div>
    </div>
  )
}

export function CompanionQrBadge() {
  return (
    <div className="relative inline-flex items-center justify-center bg-white p-2 rounded-xl border border-border shadow-xs shrink-0">
      <QRCodeSVG
        value={PROFILE.siteUrl}
        size={72}
        level="H"
        bgColor="#ffffff"
        fgColor="#134E2E"
      />
      <span
        aria-hidden="true"
        className="absolute flex items-center justify-center w-6 h-6 rounded-md bg-[#134E2E] text-[#C7EBD1] border-2 border-white font-mono font-bold text-[9px] shadow-xs"
      >
        {PROFILE.initials}
      </span>
    </div>
  )
}
