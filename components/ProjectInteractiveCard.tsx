"use client"

import Image from "next/image"
import { Github, CheckCircle2, Network } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram"
import type { ProjectArchitecture } from "@/data/architectures"
import type { ProjectItem } from "@/data/portfolio"

interface ProjectInteractiveCardProps {
  project: ProjectItem
  architecture?: ProjectArchitecture
}

export function ProjectInteractiveCard({
  project,
  architecture,
}: ProjectInteractiveCardProps) {
  return (
    <Card className="overflow-hidden border-border bg-card/90 backdrop-blur-xl py-0 gap-0">
      <Tabs defaultValue="overview" className="gap-0 min-w-0 w-full">
        <div className="px-5 sm:px-6 py-3 border-b border-border bg-muted/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Badge variant="outline" className="font-mono text-[11px] shrink-0">
              {project.architectureTag}
            </Badge>
            <span className="font-semibold text-sm truncate">{project.title}</span>
          </div>

          {architecture && (
            <TabsList className="h-8">
              <TabsTrigger value="overview" className="font-mono text-xs px-3 h-7">
                Overview
              </TabsTrigger>
              <TabsTrigger value="architecture" className="font-mono text-xs px-3 h-7 gap-1.5">
                <Network className="h-3.5 w-3.5" />
                Interactive Architecture
              </TabsTrigger>
            </TabsList>
          )}
        </div>

        <TabsContent value="overview" className="m-0">
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-[260px] bg-muted/30 border-b md:border-b-0 md:border-r border-border">
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 min-w-0 flex flex-col">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-2xl">{project.title}</CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  {project.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-5 flex-1 flex flex-col">
                <div>
                  <h2 className="font-mono uppercase tracking-wider text-xs text-muted-foreground mb-2.5">
                    Key Capabilities
                  </h2>
                  <ul className="space-y-2">
                    {project.features.map((feature) => (
                      <li
                        key={feature}
                        className="text-sm text-muted-foreground flex items-start gap-2"
                      >
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Separator />

                <div className="flex flex-wrap gap-1.5">
                  {project.tech.map((tech) => (
                    <Badge key={tech} variant="secondary" className="font-mono text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>

                <div className="pt-1 mt-auto">
                  <Button asChild>
                    <a href={project.github} target="_blank" rel="noopener noreferrer">
                      <Github className="mr-2 h-4 w-4" />
                      View Repository
                    </a>
                  </Button>
                </div>
              </CardContent>
            </div>
          </div>
        </TabsContent>

        {architecture && (
          <TabsContent value="architecture" className="m-0 p-4 sm:p-6 min-w-0 w-full">
            <ArchitectureDiagram architecture={architecture} title={project.title} />
          </TabsContent>
        )}
      </Tabs>
    </Card>
  )
}
