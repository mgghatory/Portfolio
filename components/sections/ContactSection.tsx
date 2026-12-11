"use client"

import { Mail, MapPin, Linkedin, Github } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { OptimizedSection } from "@/components/OptimizedSection"
import { GlobalLatencyMap } from "@/components/GlobalLatencyMap"
import { DeploymentForm } from "@/components/DeploymentForm"
import { PROFILE } from "@/data/portfolio"

export function ContactSection() {
  return (
    <OptimizedSection id="contact" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Get In Touch</h2>
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full" />
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Open to DevOps, Cloud Infrastructure, and SRE opportunities or architecture discussions.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          <div className="min-w-0 space-y-6">
            <Card className="p-5 sm:p-6 border-border/80 bg-card/80 backdrop-blur-xl rounded-2xl">
              <CardContent className="p-0 space-y-5">
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="p-3 bg-primary/10 rounded-full text-primary shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold">Email</h3>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-blue-600 dark:text-cyan-400 hover:underline font-mono text-xs sm:text-sm break-all"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="p-3 bg-primary/10 rounded-full text-primary shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold">Region</h3>
                    <p className="text-muted-foreground font-mono text-xs sm:text-sm">
                      {PROFILE.cloudRegion} ({PROFILE.location})
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <GlobalLatencyMap />

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button size="lg" className="w-full bg-[#0077b5] hover:bg-[#006399] text-white">
                  <Linkedin className="mr-2 h-5 w-5" />
                  LinkedIn
                </Button>
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button variant="outline" size="lg" className="w-full">
                  <Github className="mr-2 h-5 w-5" />
                  GitHub
                </Button>
              </a>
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
