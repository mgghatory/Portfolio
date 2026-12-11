"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { motion } from "motion/react"
import { toast } from "sonner"
import {
  Download,
  ChevronRight,
  Cloud,
  Container,
  Server,
  GitBranch,
  Terminal,
  Copy,
  Check,
  BookOpen,
  Github,
  Linkedin,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Sparkles } from "@/components/Sparkles"
import { PROFILE, PROJECTS, SKILL_CATEGORIES } from "@/data/portfolio"
import { scrollToTarget } from "@/components/SmoothScroll"

const HeroClusterScene = dynamic(
  () => import("@/components/three/HeroClusterScene").then((m) => m.HeroClusterScene),
  { ssr: false },
)

type CliTab = "kubectl" | "terraform" | "whoami"

const CLI_SNIPPETS: Record<CliTab, string> = {
  kubectl: [
    "$ kubectl get pods -A --field-selector=status.phase=Running",
    ...Object.values(SKILL_CATEGORIES)
      .flat()
      .slice(0, 6)
      .map(
        (s) =>
          `${s.namespace.padEnd(14)} ${s.podId.padEnd(13)} 1/1   Running   ${s.name}`,
      ),
  ].join("\n"),
  terraform: [
    "$ terraform output -json infra_summary",
    `cloud_providers = ["AWS", "Azure", "Google Cloud"]`,
    `gitops_engine   = "ArgoCD"`,
    `iac_tooling     = ["Terraform", "Ansible"]`,
    `flagship_repo   = "${PROJECTS[0]?.github ?? PROFILE.github}"`,
  ].join("\n"),
  whoami: [
    "$ whoami --verbose",
    `engineer : ${PROFILE.name}`,
    `role     : ${PROFILE.role}`,
    `region   : ${PROFILE.cloudRegion} (${PROFILE.location})`,
    `email    : ${PROFILE.email}`,
  ].join("\n"),
}

export function HeroSection() {
  const [activeCliTab, setActiveCliTab] = useState<CliTab>("kubectl")
  const [copied, setCopied] = useState(false)

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(CLI_SNIPPETS[activeCliTab])
      setCopied(true)
      toast.success("CLI output copied to clipboard")
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error("Unable to copy to clipboard")
    }
  }

  return (
    <section
      id="hero"
      className="relative isolate min-h-[100dvh] flex items-center justify-center overflow-hidden pt-24 sm:pt-28 pb-16"
    >
      <HeroClusterScene />

      {/* Subtle vignette for guaranteed text legibility in both themes */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-b from-background/40 via-background/25 to-background pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-10 items-center">
          {/* Left Column: Engineering Identity & CTAs */}
          <div className="text-center lg:text-left flex flex-col items-center lg:items-start">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-6"
            >
              <Badge
                variant="outline"
                className="gap-2 px-3 py-1.5 rounded-full bg-card/85 backdrop-blur-md border-border text-xs font-mono font-medium shadow-xs"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>{PROFILE.availability}</span>
                <Separator orientation="vertical" className="h-3 hidden sm:block" />
                <span className="hidden sm:inline text-muted-foreground">
                  {PROFILE.cloudRegion}
                </span>
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="font-display text-[clamp(2.45rem,7.2vw,4.75rem)] font-extrabold tracking-tight mb-5 leading-[1.06]"
            >
              <span className="block text-foreground mb-1.5 text-balance">
                {PROFILE.headlineTop}
              </span>
              <Sparkles>
                <span className="bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-500 dark:from-indigo-400 dark:via-blue-400 dark:to-sky-300 bg-clip-text text-transparent">
                  {PROFILE.headlineAccent}
                </span>
              </Sparkles>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="text-base sm:text-lg text-muted-foreground max-w-xl mb-7 leading-relaxed"
            >
              {PROFILE.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3 w-full sm:w-auto"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="lg" className="font-semibold gap-2 shadow-sm" asChild>
                    <a
                      href="#projects"
                      onClick={(e) => {
                        e.preventDefault()
                        scrollToTarget("#projects")
                      }}
                    >
                      <span>View Projects</span>
                      <ChevronRight className="h-4 w-4" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Explore architecture &amp; GitOps projects</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="lg" className="font-semibold gap-2 bg-card/75 backdrop-blur-md" asChild>
                    <Link href="/blog">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span>Technical Blog</span>
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Read Kubernetes &amp; GitOps guides</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="lg" className="gap-2 bg-card/75 backdrop-blur-md" asChild>
                    <a href={PROFILE.cvUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4" />
                      <span>CV</span>
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Open Resume / CV PDF</TooltipContent>
              </Tooltip>

              <div className="flex items-center gap-1.5">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-10 w-10 bg-card/75 backdrop-blur-md"
                      asChild
                    >
                      <a
                        href={PROFILE.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub"
                      >
                        <Github className="h-4 w-4" />
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>GitHub</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-10 w-10 bg-card/75 backdrop-blur-md"
                      asChild
                    >
                      <a
                        href={PROFILE.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                      >
                        <Linkedin className="h-4 w-4" />
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>LinkedIn</TooltipContent>
                </Tooltip>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="mt-8 pt-6 border-t border-border/70 flex gap-x-5 gap-y-2.5 items-center justify-center lg:justify-start flex-wrap text-muted-foreground"
            >
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <Cloud className="w-4 h-4 text-primary" />
                <span>AWS · Azure</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <Container className="w-4 h-4 text-primary" />
                <span>Docker · K8s</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <Server className="w-4 h-4 text-primary" />
                <span>Terraform · Ansible</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <GitBranch className="w-4 h-4 text-primary" />
                <span>ArgoCD · Actions</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Terminal / CLI Quick-Inspect Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-full min-w-0"
          >
            <Card className="border-border bg-card/90 backdrop-blur-xl shadow-xl overflow-hidden">
              <Tabs
                value={activeCliTab}
                onValueChange={(v) => setActiveCliTab(v as CliTab)}
                className="gap-0"
              >
                <CardHeader className="py-3 px-3 sm:px-4 border-b border-border bg-muted/40 flex flex-row items-center justify-between gap-2 space-y-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <Terminal className="h-4 w-4 text-primary shrink-0" />
                    <span className="font-mono text-[11px] sm:text-xs font-semibold whitespace-nowrap">
                      cluster-inspect
                    </span>
                    <Badge variant="secondary" className="hidden sm:inline-flex font-mono text-[10px] px-1.5 py-0">
                      zsh
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <TabsList className="h-7 p-0.5">
                      <TabsTrigger value="kubectl" className="text-[11px] font-mono px-2 h-6">
                        kubectl
                      </TabsTrigger>
                      <TabsTrigger value="terraform" className="text-[11px] font-mono px-2 h-6">
                        iac
                      </TabsTrigger>
                      <TabsTrigger value="whoami" className="text-[11px] font-mono px-2 h-6">
                        whoami
                      </TabsTrigger>
                    </TabsList>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          aria-label="Copy CLI snippet"
                          onClick={handleCopyCli}
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{copied ? "Copied!" : "Copy snippet"}</TooltipContent>
                    </Tooltip>
                  </div>
                </CardHeader>

                <CardContent className="p-0">
                  <TabsContent value="kubectl" className="m-0">
                    <div className="p-4 font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto bg-background/60">
                      <div className="text-primary font-semibold mb-2">
                        $ kubectl get pods -A --field-selector=status.phase=Running
                      </div>
                      <div className="text-muted-foreground mb-1 whitespace-pre">
                        NAMESPACE      NAME          READY   STATUS    TOOL
                      </div>
                      {Object.values(SKILL_CATEGORIES)
                        .flat()
                        .slice(0, 6)
                        .map((skill) => (
                          <div key={skill.podId} className="whitespace-pre text-foreground/90">
                            <span className="text-muted-foreground">
                              {skill.namespace.padEnd(14)}
                            </span>{" "}
                            <span>{skill.podId.padEnd(13)}</span> 1/1     {" "}
                            <span className="text-emerald-600 dark:text-emerald-400">
                              Running
                            </span>{" "}
                            <span className="text-muted-foreground">{skill.name}</span>
                          </div>
                        ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="terraform" className="m-0">
                    <div className="p-4 font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto bg-background/60 space-y-1.5">
                      <div className="text-primary font-semibold mb-2">
                        $ terraform output -json infra_summary
                      </div>
                      <div>
                        <span className="text-muted-foreground">cloud_providers</span> = [&quot;AWS&quot;, &quot;Azure&quot;, &quot;Google Cloud&quot;]
                      </div>
                      <div>
                        <span className="text-muted-foreground">gitops_engine</span>   = &quot;ArgoCD&quot;
                      </div>
                      <div>
                        <span className="text-muted-foreground">iac_tooling</span>     = [&quot;Terraform&quot;, &quot;Ansible&quot;]
                      </div>
                      <div>
                        <span className="text-muted-foreground">ci_pipelines</span>    = [&quot;GitHub Actions&quot;, &quot;Jenkins&quot;]
                      </div>
                      <div className="pt-1 text-emerald-600 dark:text-emerald-400">
                        ✓ {PROJECTS.length} documented production/architecture repositories
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="whoami" className="m-0">
                    <div className="p-4 font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto bg-background/60 space-y-1.5">
                      <div className="text-primary font-semibold mb-2">
                        $ whoami --verbose
                      </div>
                      <div>
                        <span className="text-muted-foreground">engineer :</span>{" "}
                        <span className="font-semibold text-foreground">{PROFILE.name}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">role     :</span>{" "}
                        <span>{PROFILE.role}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">region   :</span>{" "}
                        <span>
                          {PROFILE.cloudRegion} ({PROFILE.location})
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">email    :</span>{" "}
                        <span className="text-primary">{PROFILE.email}</span>
                      </div>
                    </div>
                  </TabsContent>

                  <div className="px-4 py-2.5 border-t border-border bg-muted/25 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                    <span>Press ` for interactive shell</span>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent("devops:open-terminal"))}
                      className="text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
                    >
                      Launch Shell →
                    </button>
                  </div>
                </CardContent>
              </Tabs>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
