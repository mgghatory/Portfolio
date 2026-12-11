"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { ExternalLink, Calendar, Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { TiltCard } from "@/components/TiltCard"
import { OptimizedSection } from "@/components/OptimizedSection"
import { Boop } from "@/components/Boop"
import { Sparkles } from "@/components/Sparkles"
import { CERTIFICATIONS } from "@/data/portfolio"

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
  return (
    <OptimizedSection id="certifications" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/35">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <Badge variant="outline" className="font-mono text-xs mb-3">
            {"// 04. CERTIFICATIONS"}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
            <Sparkles>Certifications &amp; Achievements</Sparkles>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Verified credentials validating expertise in cloud architecture, Linux systems, and DevOps automation.
          </p>
        </div>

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
                <Card className="relative overflow-hidden hover:shadow-2xl transition-all duration-300 border-border/80 bg-card/85 backdrop-blur-xl h-full flex flex-col rounded-3xl">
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

        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="bg-card/80 border border-border/70 rounded-2xl p-4 text-center shadow-sm"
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
