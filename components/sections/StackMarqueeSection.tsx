"use client"

import type { SVGProps } from "react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  AnsibleMark,
  ArgoCdMark,
  AwsMark,
  AzureMark,
  DockerMark,
  GcpMark,
  GithubActionsMark,
  GrafanaMark,
  HelmMark,
  JenkinsMark,
  KubernetesMark,
  LinuxMark,
  NextJsMark,
  PostgresMark,
  PrometheusMark,
  TerraformMark,
  TrivyMark,
  VmwareMark,
} from "@/components/icons/DevOpsBrandIcons"
import { SKILL_CATEGORIES } from "@/data/portfolio"

interface MarqueeTool {
  name: string
  category: string
  icon: React.ComponentType<SVGProps<SVGSVGElement>>
}

const ROW_ONE: MarqueeTool[] = [
  { name: "AWS", category: "Cloud Platform", icon: AwsMark },
  { name: "Azure", category: "Cloud Platform", icon: AzureMark },
  { name: "Google Cloud", category: "Cloud Platform", icon: GcpMark },
  { name: "Kubernetes", category: "Orchestration", icon: KubernetesMark },
  { name: "Docker", category: "Containers", icon: DockerMark },
  { name: "ArgoCD", category: "GitOps", icon: ArgoCdMark },
  { name: "Terraform", category: "Infrastructure as Code", icon: TerraformMark },
  { name: "Ansible", category: "Configuration", icon: AnsibleMark },
  { name: "Helm", category: "Kubernetes Packaging", icon: HelmMark },
]

const ROW_TWO: MarqueeTool[] = [
  { name: "GitHub Actions", category: "CI/CD Pipelines", icon: GithubActionsMark },
  { name: "Jenkins", category: "CI/CD Automation", icon: JenkinsMark },
  { name: "Prometheus", category: "Metrics & Alerting", icon: PrometheusMark },
  { name: "Grafana", category: "Observability Dashboards", icon: GrafanaMark },
  { name: "Trivy", category: "Container Security", icon: TrivyMark },
  { name: "Linux", category: "Systems & OS", icon: LinuxMark },
  { name: "VMware", category: "Virtualization", icon: VmwareMark },
  { name: "PostgreSQL", category: "Database", icon: PostgresMark },
  { name: "Next.js", category: "Web Platform", icon: NextJsMark },
]

const TOTAL_CATEGORIES = Object.keys(SKILL_CATEGORIES).length

function MarqueeChip({ tool }: { tool: MarqueeTool }) {
  const Icon = tool.icon
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="group/chip inline-flex items-center gap-2.5 rounded-full bg-muted/90 border border-border/80 px-4 py-2 text-xs sm:text-sm font-medium text-foreground/85 hover:text-foreground hover:border-foreground/25 transition-colors shrink-0 select-none cursor-default">
          <Icon className="h-4 w-4 text-foreground/70 group-hover/chip:text-foreground transition-colors" />
          <span className="font-mono tracking-tight">{tool.name}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="font-mono text-[11px]">
        {tool.category}
      </TooltipContent>
    </Tooltip>
  )
}

export function StackMarqueeSection() {
  return (
    <section
      aria-label="Production cloud and DevOps stack marquee"
      className="py-14 sm:py-16 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Production Stack &amp; Ecosystem I Operate
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          {TOTAL_CATEGORIES} core domains · Hover any tool to pause &amp; inspect
        </span>
      </div>

      <div className="group/marquee space-y-3.5 marquee-mask overflow-hidden">
        <div className="flex w-max gap-3 marquee-track-left will-change-transform">
          {[...ROW_ONE, ...ROW_ONE].map((tool, idx) => (
            <MarqueeChip key={`r1-${tool.name}-${idx}`} tool={tool} />
          ))}
        </div>

        <div className="flex w-max gap-3 marquee-track-right will-change-transform">
          {[...ROW_TWO, ...ROW_TWO].map((tool, idx) => (
            <MarqueeChip key={`r2-${tool.name}-${idx}`} tool={tool} />
          ))}
        </div>
      </div>
    </section>
  )
}
