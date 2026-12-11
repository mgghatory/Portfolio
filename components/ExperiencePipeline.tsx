"use client"

import React from "react"
import { motion } from "motion/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Building, GitCommit } from "lucide-react"
import type { ExperienceItem } from "@/data/portfolio"

interface ExperiencePipelineProps {
  experiences: ExperienceItem[]
}

export function ExperiencePipeline({ experiences }: ExperiencePipelineProps) {
  return (
    <div className="relative max-w-4xl mx-auto">
      <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-border -translate-x-1/2 hidden md:block" />
      <div className="absolute left-4 top-0 bottom-0 w-px bg-border md:hidden" />

      {experiences.map((exp, index) => (
        <div key={`${exp.company}-${exp.period}`} className="relative mb-8 md:mb-12 last:mb-0">
          <TimelineItem experience={exp} index={index} />
        </div>
      ))}
    </div>
  )
}

function TimelineItem({ experience, index }: { experience: ExperienceItem; index: number }) {
  const isEven = index % 2 === 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className={`flex flex-col md:flex-row gap-8 items-center ${isEven ? "md:flex-row-reverse" : ""}`}
    >
      <div className="hidden md:flex flex-1 justify-center px-4">
        <div className={`${!isEven ? "text-right" : "text-left"} w-full`}>
          <Badge variant="outline" className="text-xs font-mono py-1 px-3 bg-card">
            {experience.period}
          </Badge>
        </div>
      </div>

      <div className="absolute left-4 -translate-x-1/2 md:right-1/2 md:left-auto md:translate-x-1/2 flex items-center justify-center z-10">
        <div className="w-3.5 h-3.5 rounded-full bg-primary ring-4 ring-background border border-primary/50" />
      </div>

      <div className="flex-1 w-full min-w-0 pl-10 pr-0 md:px-4">
        <Card className="border-border hover:border-primary/50 transition-all duration-300 relative overflow-hidden group bg-card/90 backdrop-blur-xl gap-0 py-0">
          <div className="absolute top-3 right-3 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
            <GitCommit size={40} />
          </div>

          <CardHeader className="p-5 pb-3.5">
            <div className="md:hidden mb-2">
              <Badge variant="outline" className="font-mono text-xs">
                {experience.period}
              </Badge>
            </div>
            <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
              {experience.position}
            </CardTitle>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground text-sm pt-1">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/90">
                <Building size={14} className="text-primary" />
                {experience.company}
              </span>
              <span className="opacity-40">•</span>
              <span className="font-mono text-xs">{experience.location}</span>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="p-5 pt-4">
            <ul className="space-y-2">
              {experience.description.map((item, i) => (
                <li key={i} className="flex items-start text-sm text-muted-foreground leading-relaxed">
                  <span className="mr-2.5 mt-2 w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}
