"use client"

import dynamic from "next/dynamic"
import { useMemo, useState } from "react"
import Image from "next/image"
import { useTheme } from "next-themes"
import { motion } from "motion/react"
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ExternalLink,
  LayoutGrid,
  ShieldCheck,
  Sparkles as SparklesIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button"
import { TiltCard } from "@/components/TiltCard"
import { OptimizedSection } from "@/components/OptimizedSection"
import { Boop } from "@/components/Boop"
import { Sparkles } from "@/components/Sparkles"
import type { LiquidGlassCardItem } from "@/components/three/LiquidGlassCarousel"
import { CERTIFICATIONS } from "@/data/portfolio"

const LiquidGlassCardCarousel = dynamic(
  () => import("@/components/three/LiquidGlassCarousel").then((m) => m.LiquidGlassCardCarousel),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] sm:h-[400px] lg:h-[430px] w-full flex items-center justify-center">
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-[32px] bg-muted/80 border border-border animate-pulse" />
      </div>
    ),
  },
)

const CERT_LOGOS: Record<string, string> = {
  aws: "/images/aws.svg",
  azure: "/images/azure.svg",
  redhat: "/images/redhat.svg",
  kodekloud: "/images/kodekloud-logo.jpeg",
}

const STATS = [
  { label: "Certifications", value: "4", color: "text-primary" },
  { label: "Verified", value: "100%", color: "text-emerald-600 dark:text-emerald-400" },
  { label: "Cloud Platforms", value: "3", color: "text-primary" },
  { label: "Latest Year", value: "2024", color: "text-amber-600 dark:text-amber-400" },
]

export function CertificationsSection() {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  const [viewMode, setViewMode] = useState<"carousel" | "grid">("carousel")
  const [activeIndex, setActiveIndex] = useState(0)
  const [stepRequest, setStepRequest] = useState<{ dir: -1 | 1; seq: number } | null>(null)

  const carouselItems = useMemo<LiquidGlassCardItem[]>(
    () =>
      CERTIFICATIONS.map((cert) => ({
        id: cert.name,
        eyebrow: `${cert.issuer} · ${cert.date}`,
        title: cert.name,
        image: CERT_LOGOS[cert.icon],
        tags: [cert.issuer, cert.date, cert.verified ? "Verified" : "Credential"],
        statusLabel: "VERIFIED",
        ctaHint: "CLICK CENTER TO VERIFY CREDENTIAL ->",
        imagePadding: 74,
      })),
    [],
  )

  const activeCert = CERTIFICATIONS[activeIndex] ?? CERTIFICATIONS[0]

  const handleStep = (dir: -1 | 1) => {
    setStepRequest((prev) => ({ dir, seq: (prev?.seq ?? 0) + 1 }))
  }

  const handleSelectItem = (item: LiquidGlassCardItem) => {
    const match = CERTIFICATIONS.find((c) => c.name === item.id)
    if (match) {
      window.open(match.url, "_blank", "noopener,noreferrer")
    }
  }

  return (
    <OptimizedSection id="certifications" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/35">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="outline" className="font-mono text-xs mb-3">
              VERIFIED CREDENTIALS
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-2">
              <Sparkles>Certifications &amp; Achievements</Sparkles>
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
              Verified credentials validating expertise in cloud architecture, Linux systems, and DevOps automation.
            </p>
          </div>

          <div
            role="group"
            aria-label="Certification view mode"
            className="inline-flex items-center p-1 gap-1 rounded-full liquid-glass-pill border self-start md:self-auto"
          >
            <Button
              type="button"
              variant={viewMode === "carousel" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("carousel")}
              className="h-7 px-3 rounded-full font-mono text-xs gap-1.5"
            >
              <SparklesIcon className="h-3.5 w-3.5" />
              Liquid Canvas
            </Button>
            <Button
              type="button"
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-7 px-3 rounded-full font-mono text-xs gap-1.5"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </Button>
          </div>
        </div>

        {/* Chromatic Liquid-Glass Carousel #2 for Verified Certifications */}
        {viewMode === "carousel" && activeCert && (
          <div className="space-y-6">
            <div className="-mx-4 sm:-mx-6 lg:-mx-8 overflow-x-clip">
              <LiquidGlassCardCarousel
                items={carouselItems}
                activeIndex={activeIndex}
                stepRequest={stepRequest}
                onActiveIndexChange={setActiveIndex}
                onSelectItem={handleSelectItem}
                isDark={isDark}
                autoAdvanceMs={5500}
                ariaLabel="Interactive Three.js liquid chromatic certifications showcase"
              />
            </div>

            <div className="max-w-xl mx-auto text-center space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Badge
                  variant="secondary"
                  className="font-mono text-[11px] rounded-full px-3 py-0.5 border border-border"
                >
                  {activeCert.issuer} · {activeCert.date}
                </Badge>
                {activeCert.verified && (
                  <Badge
                    variant="outline"
                    className="font-mono text-[11px] rounded-full bg-accent text-accent-foreground border-emerald-600/30 dark:border-emerald-400/30 gap-1"
                  >
                    <ShieldCheck className="h-3 w-3" />
                    <span>Verified Credential</span>
                  </Badge>
                )}
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {activeCert.name}
              </h3>

              <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Previous certificate"
                  onClick={() => handleStep(-1)}
                  className="h-9 w-9 rounded-full"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>

                <LiquidMetalButton size="sm" asChild>
                  <a href={activeCert.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Verify Certificate</span>
                  </a>
                </LiquidMetalButton>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Next certificate"
                  onClick={() => handleStep(1)}
                  className="h-9 w-9 rounded-full"
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="font-mono text-xs text-muted-foreground">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(CERTIFICATIONS.length).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Select certificate">
                  {CERTIFICATIONS.map((cert, idx) => (
                    <button
                      key={cert.name}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`Show ${cert.name}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                        idx === activeIndex
                          ? "w-6 bg-foreground"
                          : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/65"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Classic Grid View Toggle */}
        {viewMode === "grid" && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {CERTIFICATIONS.map((cert, index) => (
              <motion.div
                key={cert.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                viewport={{ once: true }}
                className="group h-full"
              >
                <TiltCard>
                  <Card className="relative overflow-hidden hover:shadow-2xl transition-all duration-300 liquid-glass h-full flex flex-col rounded-3xl">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-500 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at top right, ${cert.accentHex}, transparent 70%)`,
                      }}
                    />

                    {cert.verified && (
                      <div
                        title="Verified Credential"
                        className="absolute top-3.5 right-3.5 z-20 bg-primary text-primary-foreground rounded-full p-1 shadow-md"
                      >
                        <Boop rotation={18} scale={1.15}>
                          <Check className="w-3.5 h-3.5" />
                        </Boop>
                      </div>
                    )}

                    <CardContent className="p-6 text-center relative z-10 flex flex-col h-full">
                      <div className="mb-5">
                        <div
                          className={`w-20 h-20 mx-auto rounded-2xl ${cert.badgeBgClass} border border-border/60 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300`}
                        >
                          <Image
                            src={CERT_LOGOS[cert.icon]}
                            alt={cert.issuer}
                            width={48}
                            height={48}
                            className="w-12 h-12 rounded-lg object-contain"
                          />
                        </div>
                      </div>

                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-lg mb-1.5 group-hover:text-primary transition-colors">
                            {cert.name}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-3 font-medium">
                            {cert.issuer}
                          </p>
                          <div className="inline-flex items-center px-3 py-1 rounded-full bg-muted text-xs font-mono text-muted-foreground mb-5">
                            <Calendar className="w-3 h-3 mr-1.5" />
                            {cert.date}
                          </div>
                        </div>

                        <div className="mt-auto">
                          <a
                            href={cert.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center justify-center w-full px-4 py-2.5 rounded-xl bg-gradient-to-r ${cert.gradientClass} text-white font-medium text-sm shadow-sm hover:shadow-lg transition-all`}
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            View Certificate
                          </a>
                        </div>
                      </div>

                      <div
                        className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${cert.gradientClass} opacity-75`}
                      />
                    </CardContent>
                  </Card>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="liquid-glass-pill border rounded-2xl p-4 text-center"
            >
              <div className={`text-2xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
              <div className="text-xs font-mono text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </OptimizedSection>
  )
}
