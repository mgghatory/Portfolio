"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { User, GraduationCap, MapPin, ShieldCheck } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { OptimizedSection } from "@/components/OptimizedSection"
import { PROFILE } from "@/data/portfolio"

export function AboutSection() {
  return (
    <OptimizedSection id="about" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">About Me</h2>
          <div className="w-20 h-1 bg-primary mx-auto rounded-full" />
        </div>

        <Card className="p-5 sm:p-10 liquid-glass-elevated rounded-3xl relative overflow-hidden">
          <div className="grid md:grid-cols-[220px_1fr] gap-6 sm:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="mx-auto md:mx-0 flex flex-col items-center text-center min-w-0"
            >
              {/* Chromatic Liquid-Metal Portrait Frame sized to natural 2:3 ratio so full head is uncropped */}
              <div className="group relative w-44 aspect-[2/3] sm:w-48 rounded-[1.75rem] p-[3.5px] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.34)] transition-transform duration-300 hover:-translate-y-0.5">
                <span
                  aria-hidden="true"
                  className="liquid-metal-halo rounded-[1.95rem] opacity-45 group-hover:opacity-75"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[1.75rem] overflow-hidden ring-1 ring-black/10 dark:ring-white/20"
                >
                  <span className="liquid-metal-ring" />
                </span>
                <div className="relative z-10 w-full h-full rounded-[calc(1.75rem-3.5px)] overflow-hidden bg-[#7A0000]">
                  <Image
                    src="/profile.jpg"
                    alt={PROFILE.name}
                    fill
                    sizes="(max-width: 640px) 176px, 192px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
              <div className="mt-4 space-y-1">
                <div className="font-bold text-lg">{PROFILE.name}</div>
                <div className="text-xs font-mono text-primary">
                  {PROFILE.role}
                </div>
                <div className="inline-flex items-center gap-1 text-xs text-muted-foreground pt-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span>{PROFILE.location}</span>
                </div>
              </div>
            </motion.div>

            <CardContent className="p-0 space-y-5 min-w-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold">Professional Profile</h3>
              </div>

              {PROFILE.aboutParagraphs.map((paragraph, i) => (
                <p key={i} className="text-base sm:text-lg leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}

              <div className="pt-4 border-t border-border/70 grid sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 rounded-2xl liquid-glass-pill p-4 border">
                  <GraduationCap className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold">{PROFILE.education.degree}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {PROFILE.education.institution}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl liquid-glass-pill p-4 border">
                  <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold">Cloud &amp; Kubernetes Certified</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      AWS · Azure · Red Hat · KodeKloud
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>
    </OptimizedSection>
  )
}
