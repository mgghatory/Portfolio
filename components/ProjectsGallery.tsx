"use client"

import { useMemo, useState } from "react"
import { ExternalLink, Github, Layers, CheckCircle2, Network } from "lucide-react"
import { LazyImage } from "@/components/LazyImage"
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { getArchitectureBySlug } from "@/data/architectures"
import type { ProjectItem } from "@/data/portfolio"

type DomainFilter = "all" | "k8s-cloud" | "cicd-containers" | "fullstack-edge"
type DetailTab = "diagram" | "overview" | "specs"

const DOMAIN_TABS: Array<{ value: DomainFilter; label: string }> = [
  { value: "all", label: "All Systems" },
  { value: "k8s-cloud", label: "Kubernetes & Cloud" },
  { value: "cicd-containers", label: "CI/CD & Containers" },
  { value: "fullstack-edge", label: "Full-Stack & Edge" },
]

function matchesDomain(project: ProjectItem, domain: DomainFilter): boolean {
  if (domain === "all") return true
  const techSet = new Set(project.tech.map((t) => t.toLowerCase()))
  if (domain === "k8s-cloud") {
    return techSet.has("kubernetes") || techSet.has("aws") || techSet.has("terraform")
  }
  if (domain === "cicd-containers") {
    return techSet.has("docker") || techSet.has("jenkins") || techSet.has("github actions")
  }
  return techSet.has("next.js") || techSet.has("react") || techSet.has("vercel")
}

export function ProjectsGallery({ projects }: { projects: ProjectItem[] }) {
  const [domain, setDomain] = useState<DomainFilter>("all")
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [detailTab, setDetailTab] = useState<DetailTab>("diagram")

  const filteredProjects = useMemo(
    () => projects.filter((p) => matchesDomain(p, domain)),
    [projects, domain],
  )

  const selectedArchitecture = useMemo(
    () => (selectedProject ? getArchitectureBySlug(selectedProject.slug) : undefined),
    [selectedProject],
  )

  const handleOpenProject = (project: ProjectItem) => {
    setDetailTab(getArchitectureBySlug(project.slug) ? "diagram" : "overview")
    setSelectedProject(project)
  }

  return (
    <div className="space-y-8">
      {/* Domain Filter Tabs */}
      <div className="flex justify-center">
        <Tabs
          value={domain}
          onValueChange={(v) => setDomain(v as DomainFilter)}
          className="w-full sm:w-auto"
        >
          <TabsList className="flex flex-wrap h-auto w-full sm:w-auto justify-center p-1 gap-1">
            {DOMAIN_TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="font-mono text-xs px-3 py-1.5"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Responsive Architecture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => {
          const hasTopology = Boolean(getArchitectureBySlug(project.slug))

          return (
            <div key={project.slug} className="h-full">
              <Card className="@container h-full overflow-hidden bg-card/90 backdrop-blur-xl border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 flex flex-col gap-0 py-0">
                <div className="relative overflow-hidden h-48 border-b border-border bg-muted/30">
                  <LazyImage
                    src={project.image}
                    alt={project.title}
                    width={600}
                    height={320}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge
                      variant="secondary"
                      className="font-mono text-[11px] bg-background/85 backdrop-blur-md border border-border"
                    >
                      {project.architectureTag}
                    </Badge>
                  </div>
                  {hasTopology && (
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant="outline"
                        className="font-mono text-[10px] bg-background/85 backdrop-blur-md border-primary/40 text-primary gap-1"
                      >
                        <Network className="h-3 w-3" />
                        <span>Topology</span>
                      </Badge>
                    </div>
                  )}
                </div>

                <CardHeader className="pt-5 pb-3">
                  <CardTitle className="text-lg font-bold tracking-tight">
                    {project.title}
                  </CardTitle>
                  <CardDescription className="text-sm line-clamp-3">
                    {project.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 pb-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((tech) => (
                      <Badge
                        key={tech}
                        variant="outline"
                        className="font-mono text-[11px] bg-muted/40"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </CardContent>

                <Separator />

                <CardFooter className="p-4 flex items-center gap-2.5 bg-muted/20">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1 font-mono text-xs gap-1.5"
                    onClick={() => handleOpenProject(project)}
                  >
                    <Layers className="h-3.5 w-3.5 text-primary" />
                    View Architecture
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 font-mono text-xs gap-1.5" asChild>
                    <a href={project.github} target="_blank" rel="noopener noreferrer">
                      <Github className="h-3.5 w-3.5" />
                      Repo
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          )
        })}
      </div>

      {/* Architecture Deep-Dive Dialog */}
      <Dialog
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null)
        }}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] sm:max-w-4xl p-0 overflow-hidden gap-0">
          {selectedProject && (
            <>
              <DialogHeader className="p-4 sm:p-6 pb-4 pr-10 border-b border-border bg-muted/25 text-left min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5 min-w-0">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {selectedProject.architectureTag}
                  </Badge>
                  <span className="font-mono text-[11px] text-muted-foreground truncate">
                    /{selectedProject.slug}
                  </span>
                </div>
                <DialogTitle className="text-lg sm:text-xl font-bold">
                  {selectedProject.title}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  {selectedProject.description}
                </DialogDescription>
              </DialogHeader>

              <Tabs
                value={detailTab}
                onValueChange={(v) => setDetailTab(v as DetailTab)}
                className="gap-0 min-w-0 w-full"
              >
                <div className="px-4 sm:px-6 py-2.5 border-b border-border bg-muted/15 min-w-0">
                  <TabsList className="group-data-[orientation=horizontal]/tabs:h-auto flex-wrap justify-start max-w-full">
                    {selectedArchitecture && (
                      <TabsTrigger value="diagram" className="font-mono text-xs px-2.5 py-1 h-7 gap-1.5">
                        <Network className="h-3.5 w-3.5" />
                        Architecture Diagram
                      </TabsTrigger>
                    )}
                    <TabsTrigger value="overview" className="font-mono text-xs px-2.5 py-1 h-7">
                      Overview
                    </TabsTrigger>
                    <TabsTrigger value="specs" className="font-mono text-xs px-2.5 py-1 h-7">
                      Stack &amp; Specs
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="max-h-[65vh] overflow-y-auto overflow-x-hidden min-w-0 w-full">
                  <div className="p-4 sm:p-6 min-w-0 w-full">
                    {selectedArchitecture && (
                      <TabsContent value="diagram" className="m-0 min-w-0 w-full">
                        <ArchitectureDiagram
                          architecture={selectedArchitecture}
                          title={selectedProject.title}
                        />
                      </TabsContent>
                    )}

                    <TabsContent value="overview" className="m-0 space-y-5 min-w-0">
                      <div className="rounded-xl overflow-hidden border border-border bg-muted/30">
                        <LazyImage
                          src={selectedProject.image}
                          alt={`${selectedProject.title} architecture diagram`}
                          width={800}
                          height={420}
                          className="w-full h-56 sm:h-64 object-cover"
                        />
                      </div>

                      <div>
                        <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2.5">
                          System Capabilities &amp; Highlights
                        </h4>
                        <ul className="space-y-2">
                          {selectedProject.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-2.5 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </TabsContent>

                    <TabsContent value="specs" className="m-0 space-y-5 min-w-0">
                      <div>
                        <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2.5">
                          Architecture Summary
                        </h4>
                        <Card className="border-border bg-muted/20 p-4">
                          <p className="text-sm leading-relaxed text-foreground/90">
                            {selectedArchitecture?.summary ?? selectedProject.description}
                          </p>
                        </Card>
                      </div>

                      <Separator />

                      <div>
                        <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2.5">
                          Stack Components ({selectedProject.tech.length})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedProject.tech.map((tech) => (
                            <Badge key={tech} variant="secondary" className="font-mono text-xs px-3 py-1">
                              {tech}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </TabsContent>
                  </div>
                </div>
              </Tabs>

              <div className="p-3.5 sm:p-4 sm:px-6 border-t border-border bg-muted/20 flex flex-wrap items-center justify-end gap-2 min-w-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedProject(null)}
                >
                  Close
                </Button>
                <Button size="sm" className="gap-2" asChild>
                  <a
                    href={selectedProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github className="h-4 w-4" />
                    <span>Open GitHub Repository</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
