"use client"

import { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { Mail, MapPin, Linkedin, Github, Copy, Check, ArrowUpRight, IdCard } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { OptimizedSection } from "@/components/OptimizedSection"
import { GlobalLatencyMap } from "@/components/GlobalLatencyMap"
import { DeploymentForm } from "@/components/DeploymentForm"
import { PlayfulBusinessCard } from "@/components/business-card/PlayfulBusinessCard"
import { PROFILE } from "@/data/portfolio"

export function ContactSection() {
  const [emailCopied, setEmailCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setEmailCopied(true)
      toast.success("Email copied to clipboard")
      window.setTimeout(() => setEmailCopied(false), 1800)
    } catch {
      toast.error("Unable to copy email")
    }
  }

  return (
    <OptimizedSection id="contact" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs mb-3 text-muted-foreground">
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">05</span>
              <span>/</span>
              <span className="uppercase tracking-wider">Digital card &amp; contact</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Get In Touch
            </h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md">
            Open to DevOps, Cloud Infrastructure, and SRE opportunities or architecture discussions.
          </p>
        </div>

        {/* Digital Business Card Centerpiece */}
        <Card className="mb-10 liquid-glass-elevated p-5 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <Badge variant="outline" className="font-mono text-[11px] gap-1.5 mb-2 rounded-full liquid-glass-pill">
              <IdCard className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>DIGITAL INFRASTRUCTURE PASS</span>
            </Badge>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-lg">
              Drag to spin 360°, click to flip between the mint card and &ldquo;Jimmy&rdquo; signature back, or export a PNG / vCard.
            </p>
          </div>

          <PlayfulBusinessCard />

          <div className="mt-4 flex justify-center">
            <Button variant="ghost" size="sm" className="font-mono text-xs gap-1 text-muted-foreground" asChild>
              <Link href="/card">
                <span>Open dedicated /card pass</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          <div className="min-w-0 space-y-6">
            <Card className="liquid-glass py-0 gap-0">
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3 min-w-0">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="p-2.5 bg-primary/10 rounded-lg text-primary shrink-0 border border-primary/20">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold">Email</h3>
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="text-primary hover:underline font-mono text-xs sm:text-sm break-all"
                      >
                        {PROFILE.email}
                      </a>
                    </div>
                  </div>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="font-mono text-xs gap-1.5 shrink-0"
                      >
                        {emailCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {emailCopied ? "Email copied!" : "Copy email to clipboard"}
                    </TooltipContent>
                  </Tooltip>
                </div>

                <Separator />

                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="p-2.5 bg-primary/10 rounded-lg text-primary shrink-0 border border-primary/20">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold">Primary Region</h3>
                    <p className="text-muted-foreground font-mono text-xs sm:text-sm">
                      {PROFILE.cloudRegion} ({PROFILE.location})
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <GlobalLatencyMap />

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Button size="lg" className="flex-1 gap-2" asChild>
                <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </a>
              </Button>
              <Button variant="outline" size="lg" className="flex-1 gap-2" asChild>
                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              </Button>
            </div>
          </div>

          <div className="min-w-0">
            <DeploymentForm />
          </div>
        </div>
      </div>
    </OptimizedSection>
  )
}
