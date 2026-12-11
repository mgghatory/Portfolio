"use client"

import React from "react"
import { motion } from "motion/react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building, GitCommit } from "lucide-react"
import type { ExperienceItem } from "@/data/portfolio"

interface ExperiencePipelineProps {
  experiences: ExperienceItem[]
}

export function ExperiencePipeline({ experiences }: ExperiencePipelineProps) {
  return (
    <div className="relative max-w-4xl mx-auto">
      <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-500/50 via-blue-500/40 to-transparent -translate-x-1/2 hidden md:block" />
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-500/50 via-blue-500/40 to-transparent md:hidden" />

      {experiences.map((exp, index) => (
        <div key={`${exp.company}-${exp.period}`} className="relative mb-8 md:mb-14 last:mb-0">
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
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay: index * 0.08 }}
      className={`flex flex-col md:flex-row gap-8 items-center ${isEven ? "md:flex-row-reverse" : ""}`}
    >
      <div className="hidden md:flex flex-1 justify-center px-4">
        <div className={`${!isEven ? "text-right" : "text-left"} w-full`}>
          <Badge variant="outline" className="text-sm font-mono py-1 px-3 border-cyan-500/50 text-cyan-600 dark:text-cyan-400">
            {experience.period}
          </Badge>
        </div>
      </div>

      <div className="absolute left-4 -translate-x-1/2 md:right-1/2 md:left-auto md:translate-x-1/2 flex items-center justify-center z-10">
        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 ring-4 ring-cyan-500/20 shadow-lg" />
      </div>

      <div className="flex-1 w-full min-w-0 pl-10 pr-0 md:px-4">
        <Card className="hover:shadow-xl transition-all duration-300 border-t-4 border-t-cyan-500 relative overflow-hidden group bg-card/80 backdrop-blur-xl rounded-2xl hover:-translate-y-1">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <GitCommit size={56} />
          </div>
          <CardContent className="p-5 sm:p-6">
            <div className="md:hidden mb-3">
              <Badge variant="outline" className="font-mono border-cyan-500/50 text-cyan-600 dark:text-cyan-400">
                {experience.period}
              </Badge>
            </div>

            <h3 className="text-xl font-bold mb-1 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
              {experience.position}
            </h3>
            <div className="flex items-center text-muted-foreground text-sm mb-4">
              <Building size={14} className="mr-2" />
              <span className="font-medium">{experience.company}</span>
              <span className="mx-2 opacity-40">•</span>
              <span className="font-mono text-xs">{experience.location}</span>
            </div>

            <ul className="space-y-2">
              {experience.description.map((item, i) => (
                <li key={i} className="flex items-start text-sm text-muted-foreground">
                  <span className="mr-2.5 mt-1.5 w-1.5 h-1.5 bg-cyan-500 rounded-full flex-shrink-0" />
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
