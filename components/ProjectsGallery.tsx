"use client"

import React, { useRef } from "react"
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react"
import { ExternalLink, Github } from "lucide-react"
import { LazyImage } from "@/components/LazyImage"
import { TiltCard } from "@/components/TiltCard"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { ProjectItem } from "@/data/portfolio"

export function ProjectsGallery({ projects }: { projects: ProjectItem[] }) {
  const targetRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: targetRef,
  })

  const x = useTransform(scrollYProgress, [0, 1], ["4%", "-52%"])

  const renderCard = (project: ProjectItem) => (
    <div
      key={project.slug}
      className="w-full min-w-0 lg:w-[540px] h-auto min-h-[430px] lg:h-[520px] flex-shrink-0"
      data-cursor="View"
    >
      <TiltCard>
        <Card className="@container h-full hover:shadow-2xl transition-all duration-300 relative overflow-hidden bg-card/85 backdrop-blur-xl border-border/80 rounded-3xl group flex flex-col">
          <div className="relative overflow-hidden h-44 @[420px]:h-52 rounded-t-3xl border-b border-border/60">
            <LazyImage
              src={project.image}
              alt={project.title}
              width={600}
              height={320}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 text-cyan-300 font-mono text-[11px] border border-cyan-500/30 backdrop-blur-md">
              {project.architectureTag}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-end justify-end p-4">
              <div className="bg-background/90 rounded-full p-2.5 shadow-lg">
                <ExternalLink className="h-4 w-4 text-blue-600 dark:text-cyan-400" />
              </div>
            </div>
          </div>

          <CardHeader className="pb-3">
            <CardTitle className="text-xl font-bold group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
              {project.title}
            </CardTitle>
            <CardDescription className="text-sm line-clamp-3">{project.description}</CardDescription>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col pt-0">
            <div className="flex flex-wrap gap-1.5">
              {project.tech.map((tech) => (
                <Badge
                  key={tech}
                  variant="secondary"
                  className="font-mono text-[11px] bg-muted/70 border border-border/60"
                >
                  {tech}
                </Badge>
              ))}
            </div>

            <div className="mt-auto pt-4">
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-muted/70 hover:bg-primary hover:text-primary-foreground border border-border font-medium text-sm transition-colors"
              >
                <Github className="mr-2 h-4 w-4" />
                View Repository
              </a>
            </div>
          </CardContent>
        </Card>
      </TiltCard>
    </div>
  )

  if (shouldReduceMotion) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 px-0 lg:px-8 max-w-7xl mx-auto">
        {projects.map(renderCard)}
      </div>
    )
  }

  return (
    <>
      {/* Desktop Horizontal Scroll Gallery */}
      <div ref={targetRef} className="hidden lg:block relative h-[220vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <motion.div style={{ x }} className="flex gap-8 px-12 w-max">
            {projects.map(renderCard)}
          </motion.div>
        </div>
      </div>

      {/* Mobile & Tablet Clean Grid */}
      <div className="lg:hidden grid md:grid-cols-2 gap-6">
        {projects.map(renderCard)}
      </div>
    </>
  )
}
