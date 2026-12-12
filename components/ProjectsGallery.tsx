"use client"

import dynamic from "next/dynamic"
import { useMemo, useState } from "react"
import { useTheme } from "next-themes"
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  FolderTree,
  Github,
  Layers,
  LayoutGrid,
  CheckCircle2,
  Network,
  Sparkles,
} from "lucide-react"
import { LazyImage } from "@/components/LazyImage"
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram"
import { AiFileTree, type AiFileTreeNode } from "@/components/ai-elements/file-tree"
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button"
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

const LiquidGlassCarousel = dynamic(
  () => import("@/components/three/LiquidGlassCarousel").then((m) => m.LiquidGlassCarousel),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] sm:h-[400px] lg:h-[430px] w-full flex items-center justify-center">
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-[32px] bg-muted/80 border border-border animate-pulse" />
      </div>
    ),
  },
)

type DomainFilter = "all" | "k8s-cloud" | "cicd-containers" | "fullstack-edge"
type DetailTab = "diagram" | "files" | "overview" | "specs"
type ViewMode = "carousel" | "grid"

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

function buildProjectFileTree(project: ProjectItem): AiFileTreeNode[] {
  const techLower = project.tech.map((t) => t.toLowerCase())
  const nodes: AiFileTreeNode[] = []

  if (techLower.some((t) => t.includes("terraform") || t.includes("aws") || t.includes("azure"))) {
    nodes.push({
      path: "infra/terraform",
      name: "infra/terraform",
      type: "folder",
      badge: "IaC",
      defaultOpen: true,
      children: [
        {
          path: "infra/terraform/main.tf",
          name: "main.tf",
          type: "file",
          language: "hcl",
          summary: `Core infrastructure resources for ${project.title}`,
          snippet: `# ${project.title} — ${project.architectureTag}\nterraform {\n  required_version = ">= 1.6"\n}\n\nlocals {\n  project = "${project.slug}"\n  stack   = [${project.tech.map((t) => `"${t}"`).join(", ")}]\n}`,
        },
        {
          path: "infra/terraform/variables.tf",
          name: "variables.tf",
          type: "file",
          language: "hcl",
          summary: "Parameterized environment & region inputs",
          snippet: `variable "environment" {\n  type    = string\n  default = "production"\n}\n\nvariable "region" {\n  type    = string\n  default = "eu-central-1"\n}`,
        },
      ],
    })
  }

  if (techLower.some((t) => t.includes("kubernetes") || t.includes("argocd") || t.includes("helm"))) {
    nodes.push({
      path: "deploy/k8s",
      name: "deploy/k8s",
      type: "folder",
      badge: "GitOps",
      defaultOpen: true,
      children: [
        {
          path: "deploy/k8s/application.yaml",
          name: "application.yaml",
          type: "file",
          language: "yaml",
          summary: "Declarative cluster workload & sync configuration",
          snippet: `apiVersion: argoproj.io/v1alpha1\nkind: Application\nmetadata:\n  name: ${project.slug}\n  namespace: argocd\nspec:\n  project: default\n  destination:\n    namespace: ${project.slug}\n    server: https://kubernetes.default.svc\n  syncPolicy:\n    automated:\n      prune: true\n      selfHeal: true`,
        },
      ],
    })
  }

  if (techLower.some((t) => t.includes("docker") || t.includes("jenkins") || t.includes("actions"))) {
    nodes.push({
      path: ".github/workflows",
      name: ".github/workflows",
      type: "folder",
      badge: "CI/CD",
      defaultOpen: true,
      children: [
        {
          path: ".github/workflows/pipeline.yml",
          name: "pipeline.yml",
          type: "file",
          language: "yaml",
          summary: "Automated build, security check, and delivery workflow",
          snippet: `name: ${project.title} CI\non:\n  push:\n    branches: [main]\njobs:\n  verify-and-build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Verify stack\n        run: echo "Stack: ${project.tech.join(" / ")}"`,
        },
      ],
    })
  }

  nodes.push({
    path: "README.md",
    name: "README.md",
    type: "file",
    language: "markdown",
    badge: "Docs",
    summary: project.description,
    snippet: `# ${project.title}\n\nArchitecture: ${project.architectureTag}\nRepository: ${project.github}\n\n## Capabilities\n${project.features.map((f) => `- ${f}`).join("\n")}`,
  })

  return nodes
}

export function ProjectsGallery({ projects }: { projects: ProjectItem[] }) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  const [domain, setDomain] = useState<DomainFilter>("all")
  const [viewMode, setViewMode] = useState<ViewMode>("carousel")
  const [activeIndex, setActiveIndex] = useState(0)
  const [stepRequest, setStepRequest] = useState<{ dir: -1 | 1; seq: number } | null>(null)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [detailTab, setDetailTab] = useState<DetailTab>("diagram")

  const filteredProjects = useMemo(
    () => projects.filter((p) => matchesDomain(p, domain)),
    [projects, domain],
  )

  const safeIndex =
    filteredProjects.length > 0 ? Math.min(activeIndex, filteredProjects.length - 1) : 0
  const activeProject = filteredProjects[safeIndex] ?? filteredProjects[0] ?? null

  const selectedArchitecture = useMemo(
    () => (selectedProject ? getArchitectureBySlug(selectedProject.slug) : undefined),
    [selectedProject],
  )

  const handleDomainChange = (nextDomain: string) => {
    setDomain(nextDomain as DomainFilter)
    setActiveIndex(0)
    setStepRequest(null)
  }

  const handleOpenProject = (project: ProjectItem) => {
    setDetailTab(getArchitectureBySlug(project.slug) ? "diagram" : "overview")
    setSelectedProject(project)
  }

  const handleStep = (dir: -1 | 1) => {
    if (filteredProjects.length <= 1) return
    setStepRequest((prev) => ({ dir, seq: (prev?.seq ?? 0) + 1 }))
  }

  return (
    <div className="space-y-8">
      {/* Domain Filter Tabs & View Switch */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <Tabs
          value={domain}
          onValueChange={handleDomainChange}
          className="w-full sm:w-auto"
        >
          <TabsList className="flex flex-wrap group-data-[orientation=horizontal]/tabs:h-auto min-h-9 w-full sm:w-auto justify-center p-1 gap-1 liquid-glass-pill rounded-2xl border">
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

        <div
          role="group"
          aria-label="Project view mode"
          className="inline-flex items-center p-1 gap-1 rounded-full liquid-glass-pill border"
        >
          <Button
            type="button"
            variant={viewMode === "carousel" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("carousel")}
            className="h-7 px-3 rounded-full font-mono text-xs gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Liquid Canvas
          </Button>
          <Button
            type="button"
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("grid")}
            className="h-7 px-3 rounded-full font-mono text-xs gap-1.5"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </Button>
        </div>
      </div>

      {/* Mode 1: Three.js Liquid Chromatic Glass Carousel */}
      {viewMode === "carousel" && activeProject && (
        <div className="space-y-6">
          <div className="-mx-4 sm:-mx-6 lg:-mx-8 overflow-x-clip">
            <LiquidGlassCarousel
              projects={filteredProjects}
              activeIndex={safeIndex}
              stepRequest={stepRequest}
              onActiveIndexChange={setActiveIndex}
              onSelectProject={handleOpenProject}
              isDark={isDark}
            />
          </div>

          {/* Editorial Caption & Navigation Controls */}
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge
                variant="secondary"
                className="font-mono text-[11px] rounded-full px-3 py-0.5 border border-border"
              >
                {activeProject.architectureTag}
              </Badge>
              {getArchitectureBySlug(activeProject.slug) && (
                <Badge
                  variant="outline"
                  className="font-mono text-[11px] rounded-full bg-accent text-accent-foreground border-emerald-600/30 dark:border-emerald-400/30 gap-1"
                >
                  <Network className="h-3 w-3" />
                  <span>Interactive Topology</span>
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {activeProject.title}
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {activeProject.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {activeProject.tech.map((tech) => (
                <Badge
                  key={tech}
                  variant="secondary"
                  className="rounded-full font-mono text-[11px] bg-muted border-0 px-2.5 py-0.5"
                >
                  {tech}
                </Badge>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous project"
                disabled={filteredProjects.length <= 1}
                onClick={() => handleStep(-1)}
                className="h-9 w-9 rounded-full"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>

              <LiquidMetalButton size="sm" onClick={() => handleOpenProject(activeProject)}>
                <Layers className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Inspect Architecture</span>
              </LiquidMetalButton>

              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-full font-mono text-xs gap-1.5 px-4"
                asChild
              >
                <a href={activeProject.github} target="_blank" rel="noopener noreferrer">
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next project"
                disabled={filteredProjects.length <= 1}
                onClick={() => handleStep(1)}
                className="h-9 w-9 rounded-full"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col items-center gap-2 pt-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {String(safeIndex + 1).padStart(2, "0")} /{" "}
                  {String(filteredProjects.length).padStart(2, "0")}
                </span>
                {filteredProjects.length > 1 && (
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Select project">
                    {filteredProjects.map((project, idx) => (
                      <button
                        key={project.slug}
                        type="button"
                        role="tab"
                        aria-selected={idx === safeIndex}
                        aria-label={`Show ${project.title}`}
                        onClick={() => setActiveIndex(idx)}
                        className={`h-1.5 rounded-full transition-all duration-200 ${
                          idx === safeIndex
                            ? "w-6 bg-foreground"
                            : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/65"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                Drag canvas to bend glass · Click center card to inspect topology
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Responsive Architecture Grid */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => {
          const hasTopology = Boolean(getArchitectureBySlug(project.slug))

          return (
            <div key={project.slug} className="h-full">
              <Card className="@container h-full overflow-hidden rounded-[1.5rem] liquid-glass hover:border-foreground/25 hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-0 py-0">
                <div className="relative overflow-hidden h-48 border-b border-border bg-muted">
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
                        className="font-mono text-[10px] bg-accent text-accent-foreground border-emerald-600/30 dark:border-emerald-400/30 gap-1"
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
                        variant="secondary"
                        className="rounded-full font-mono text-[11px] bg-muted border-0 px-2.5 py-0.5"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </CardContent>

                <Separator />

                <CardFooter className="p-4 flex items-center gap-2.5 bg-background/25">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1 rounded-full font-mono text-xs gap-1.5"
                    onClick={() => handleOpenProject(project)}
                  >
                    <Layers className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    View Architecture
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 rounded-full font-mono text-xs gap-1.5" asChild>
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
      )}

      {/* Architecture Deep-Dive Dialog */}
      <Dialog
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null)
        }}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] sm:max-w-4xl p-0 overflow-hidden gap-0 liquid-glass-elevated border">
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
                    <TabsTrigger value="files" className="font-mono text-xs px-2.5 py-1 h-7 gap-1.5">
                      <FolderTree className="h-3.5 w-3.5" />
                      Repo Structure
                    </TabsTrigger>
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

                    <TabsContent value="files" className="m-0 min-w-0 w-full">
                      <AiFileTree
                        nodes={buildProjectFileTree(selectedProject)}
                        title={selectedProject.slug}
                      />
                    </TabsContent>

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
                              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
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
