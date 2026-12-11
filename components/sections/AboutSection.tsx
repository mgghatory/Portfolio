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
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full" />
        </div>

        <Card className="p-5 sm:p-10 bg-card/80 backdrop-blur-xl border-border/80 shadow-xl rounded-3xl relative overflow-hidden">
          <div className="grid md:grid-cols-[220px_1fr] gap-6 sm:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="mx-auto md:mx-0 flex flex-col items-center text-center min-w-0"
            >
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl overflow-hidden border-2 border-cyan-500/40 shadow-lg shadow-cyan-500/10">
                <Image
                  src="/profile.jpg"
                  alt={PROFILE.name}
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
              <div className="mt-4 space-y-1">
                <div className="font-bold text-lg">{PROFILE.name}</div>
                <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
                  {PROFILE.role}
                </div>
                <div className="inline-flex items-center gap-1 text-xs text-muted-foreground pt-1">
                  <MapPin className="h-3.5 w-3.5 text-blue-500" />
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
                <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-4 border border-border/60">
                  <GraduationCap className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold">{PROFILE.education.degree}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {PROFILE.education.institution}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-4 border border-border/60">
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
