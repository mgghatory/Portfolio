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
  themeMode = "dark",
  className,
}: PlayfulFaceProps) {
  const isLight = themeMode === "light"
  const latestRole = EXPERIENCES[0]?.position ?? PROFILE.role
  const orgLocation = EXPERIENCES[0]
    ? `${EXPERIENCES[0].company} • ${EXPERIENCES[0].location}`
    : PROFILE.location

  return (
    <div
      className={cn(
        "relative w-full h-full rounded-3xl overflow-hidden flex items-center justify-between select-none border transition-colors duration-300",
        isLight
          ? "bg-[#FFFFFF] text-[#0B1120] border-[#C7D2FE]"
          : "bg-[#0F1624] text-[#F1F5F9] border-[#2B3B5E]",
        exportMode ? "p-8 gap-6" : "p-4 sm:p-7 gap-3 sm:gap-6",
        className,
      )}
    >
      {/* Electric cobalt/indigo organic wavy SVG blob shapes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 300"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <path
          d="M-30,65 C45,18 125,95 215,52 C295,14 385,78 510,28 L510,-20 L-30,-20 Z"
          fill={isLight ? "#EEF2FF" : "#172033"}
          opacity="0.95"
        />
        <path
          d="M-20,255 C60,210 155,275 260,232 C345,196 420,245 505,212 L505,320 L-20,320 Z"
          fill={isLight ? "#E0E7FF" : "#1D2B4A"}
          opacity={isLight ? "0.78" : "0.72"}
        />
        <circle
          cx="390"
          cy="90"
          r="102"
          fill={isLight ? "#6366F1" : "#4F46E5"}
          opacity={isLight ? "0.12" : "0.22"}
        />
        <path
          d="M275,270 C310,205 390,190 455,235 C485,256 495,285 495,310 L260,310 Z"
          fill="#3B82F6"
          opacity={isLight ? "0.14" : "0.16"}
        />
      </svg>

      {/* Left Column: Playful Display Typography & Role */}
      <div className="relative z-10 flex-1 min-w-0 h-full flex flex-col justify-between py-0.5">
        <div
          className={cn(
            "inline-flex items-center gap-1.5 w-fit rounded-full border px-2.5 py-0.5 font-mono text-[10px] sm:text-[11px] font-semibold",
            isLight
              ? "bg-[#EEF2FF]/95 border-[#C7D2FE] text-[#4338CA]"
              : "bg-[#1D2B4A]/90 border-[#6366F1]/40 text-[#A5B4FC]",
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isLight ? "bg-[#2563EB]" : "bg-[#3B82F6]",
            )}
          />
          <span>{PROFILE.cloudRegion}</span>
        </div>

        <div className="my-auto py-1">
          <h3
            className={cn(
              "font-display font-extrabold tracking-tight leading-[1.08]",
              isLight ? "text-[#0B1120]" : "text-[#F1F5F9]",
              exportMode ? "text-[1.95rem]" : "text-xl sm:text-[1.75rem]",
            )}
          >
            {PROFILE.name}
          </h3>
          <p
            className={cn(
              "font-semibold mt-1 sm:mt-1.5 tracking-tight leading-snug",
              isLight ? "text-[#4F46E5]" : "text-[#93C5FD]",
              exportMode ? "text-base" : "text-xs sm:text-sm",
            )}
          >
            {latestRole}
          </p>
          <p
            className={cn(
              "font-mono mt-0.5 sm:mt-1 truncate",
              isLight ? "text-[#475569]" : "text-[#94A3B8]",
              exportMode ? "text-xs" : "text-[10.5px] sm:text-xs",
            )}
          >
            {orgLocation}
          </p>
        </div>

        <div
          className={cn(
            "font-mono truncate",
            isLight ? "text-[#475569]" : "text-[#94A3B8]",
            exportMode ? "text-[11px]" : "text-[10px] sm:text-[11px]",
          )}
        >
          {formatHostPath(PROFILE.siteUrl)}
        </div>
      </div>

      {/* Right Column: Clean Square Portrait Frame */}
      <div
        className={cn(
          "relative z-10 shrink-0 rounded-2xl border-2 overflow-hidden shadow-md",
          isLight
            ? "border-[#6366F1]/35 bg-[#EEF2FF]"
            : "border-[#6366F1]/50 bg-[#172033]",
          exportMode
            ? "w-[152px] h-[152px]"
            : "w-[92px] h-[92px] sm:w-[138px] sm:h-[138px]",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/profile.jpg"
          alt={PROFILE.name}
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  )
}

export function PlayfulCardBack({
  exportMode = false,
  themeMode = "dark",
  className,
}: PlayfulFaceProps) {
  const isLight = themeMode === "light"

  return (
    <div
      className={cn(
        "relative w-full h-full rounded-3xl overflow-hidden flex flex-col justify-between select-none border transition-colors duration-300",
        isLight
          ? "bg-[#EEF2FF] text-[#1E1B4B] border-[#C7D2FE]"
          : "bg-[#111836] text-[#E0E7FF] border-[#312E81]",
        exportMode ? "p-8" : "p-4 sm:p-7",
        className,
      )}
    >
      {/* Subtle indigo/cobalt organic contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 300"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <path
          d="M-25,70 C55,20 140,105 245,55 C340,10 420,80 510,35 L510,-20 L-25,-20 Z"
          fill={isLight ? "#E0E7FF" : "#1D2B4A"}
          opacity={isLight ? "0.85" : "0.7"}
        />
        <path
          d="M-20,255 C90,210 190,285 310,235 C390,200 455,245 505,220 L505,320 L-20,320 Z"
          fill={isLight ? "#DBEAFE" : "#090D16"}
          opacity="0.82"
        />
        <circle
          cx="95"
          cy="215"
          r="78"
          fill={isLight ? "#6366F1" : "#4F46E5"}
          opacity={isLight ? "0.15" : "0.22"}
        />
      </svg>

      {/* Top Tag */}
      <div
        className={cn(
          "relative z-10 flex items-center justify-between text-[10px] sm:text-[11px] font-mono",
          isLight ? "text-[#3730A3]" : "text-[#CBD5E1]",
        )}
      >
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
            stroke={isLight ? "#1E1B4B" : "#E0E7FF"}
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* J stem + sweeping loop into i, m, m, y */}
          <path
            d="M84,26 C81,56 79,88 64,104 C51,117 31,111 33,94 C35,78 58,72 86,66 C99,63 107,56 112,48 C109,62 108,74 115,76 C122,78 131,64 139,51 C138,63 138,74 140,76 C141,65 151,48 161,50 C168,51 168,66 168,75 C171,64 180,48 190,50 C197,51 196,67 199,74 C203,64 212,49 221,50 C228,51 227,66 229,74 C232,64 241,48 250,50 C257,51 255,68 260,74 C264,77 271,69 277,52 C276,65 279,74 286,72 C292,70 299,59 304,48 C299,78 294,104 280,115 C268,124 252,117 256,104 C261,91 285,84 314,74"
            fill="none"
            stroke={isLight ? "#1E1B4B" : "#E0E7FF"}
            strokeWidth="7.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Playful dot over i */}
          <circle cx="117" cy="31" r="4.8" fill={isLight ? "#2563EB" : "#93C5FD"} />
          {/* Brush flourish underline */}
          <path
            d="M96,95 C146,85 210,82 262,88"
            fill="none"
            stroke={isLight ? "#4F46E5" : "#60A5FA"}
            strokeWidth="3.6"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      </div>

      {/* Subtle Monospace Footer */}
      <div
        className={cn(
          "relative z-10 flex items-center justify-between text-[10px] sm:text-[11px] font-mono",
          isLight ? "text-[#475569]" : "text-[#CBD5E1]",
        )}
      >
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
        fgColor="#1E1B4B"
      />
      <span
        aria-hidden="true"
        className="absolute flex items-center justify-center w-6 h-6 rounded-md bg-[#4F46E5] text-white border-2 border-white font-mono font-bold text-[9px] shadow-xs"
      >
        {PROFILE.initials}
      </span>
    </div>
  )
}
