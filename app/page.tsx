import Link from "next/link"
import { BookOpen, FolderGit2, IdCard, ShieldCheck, Sparkles } from "lucide-react"
import { ScrollProgress } from "@/components/ScrollProgress"
import { HeroSection } from "@/components/sections/HeroSection"
import { ManifestoScrubSection } from "@/components/sections/ManifestoScrubSection"
import { RotaryDevOpsDial } from "@/components/sections/RotaryDevOpsDial"
import { StackMarqueeSection } from "@/components/sections/StackMarqueeSection"
import { LiveOpsReelSection } from "@/components/sections/LiveOpsReelSection"
import { DevOpsLifecycle } from "@/components/DevOpsLifecycle"
import { DevOpsShowcaseSection } from "@/components/sections/DevOpsShowcaseSection"
import { AboutSection } from "@/components/sections/AboutSection"
import { ExperiencePipeline } from "@/components/ExperiencePipeline"
import { ProjectsGallery } from "@/components/ProjectsGallery"
import { SkillCluster } from "@/components/SkillCluster"
import { CertificationsSection } from "@/components/sections/CertificationsSection"
import { ContactSection } from "@/components/sections/ContactSection"
import { ClosingCtaSection } from "@/components/sections/ClosingCtaSection"
import { ScrollToTopButton } from "@/components/sections/ScrollToTopButton"
import { StatusFooter } from "@/components/StatusFooter"
import { OptimizedSection } from "@/components/OptimizedSection"
import { Separator } from "@/components/ui/separator"
import {
  CERTIFICATIONS,
  EXPERIENCES,
  PROJECTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio"
import { getAllPosts } from "@/lib/blog"

export default function PortfolioPage() {
  const allPosts = getAllPosts()

  const exploreCards = [
    {
      title: "Work",
      meta: `${PROJECTS.length} systems · ${EXPERIENCES.length} roles`,
      summary: "Production Kubernetes clusters, Terraform AWS modules, and automated CI/CD pipelines.",
      href: "/projects",
      cta: "Work →",
      icon: FolderGit2,
      chips: PROJECTS.slice(0, 3).map((p) => p.architectureTag),
    },
    {
      title: "Writing",
      meta: `${allPosts.length} deep-dives`,
      summary: "Explorable Kubernetes guides covering ArgoCD GitOps drift and Sealed Secrets cryptography.",
      href: "/blog",
      cta: "Blog →",
      icon: BookOpen,
      chips: allPosts.slice(0, 3).map((p) => p.slug),
    },
    {
      title: "Digital Card",
      meta: "3D pass · QR · vCard",
      summary: "Interactive mint & forest-green digital business card with PNG, vCard, and Wallet actions.",
      href: "/card",
      cta: "Card →",
      icon: IdCard,
      chips: ["3D Spin", "3x PNG", ".vcf vCard"],
    },
    {
      title: "About",
      meta: `${CERTIFICATIONS.length} verified certs`,
      summary: "DevOps engineering background, AWS & Azure credentials, and hands-on system tooling.",
      href: "/about",
      cta: "About →",
      icon: ShieldCheck,
      chips: ["AWS", "Azure", "Red Hat"],
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <ScrollProgress />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-full z-[110]"
      >
        Skip to main content
      </a>

      <main id="main-content" role="main">
        <HeroSection />

        <Separator />

        {/* 01 Launched & infrastructure */}
        <OptimizedSection id="projects" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="inline-flex items-center gap-2.5 mb-3">
                  <span className="inline-flex items-center justify-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs font-medium text-foreground">
                    01
                  </span>
                  <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                    Launched &amp; infrastructure
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  Infrastructure &amp; Systems
                </h2>
              </div>

              <div className="flex flex-col items-start md:items-end gap-2.5">
                <p className="text-muted-foreground max-w-md text-sm sm:text-base md:text-right">
                  Declarative GitOps, automated AWS provisioning, and interactive architecture topologies.
                </p>
                <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-lilac)] text-[var(--color-lilac-ink)] px-3.5 py-1 text-xs font-medium">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {CERTIFICATIONS.length} Verified Credentials · AWS, Azure, Red Hat &amp; KodeKloud
                  </span>
                </div>
              </div>
            </div>

            <ProjectsGallery projects={PROJECTS} />
          </div>
        </OptimizedSection>

        <Separator />
        <ManifestoScrubSection />

        <Separator />
        <RotaryDevOpsDial />

        <Separator />

        {/* 02 Skills & cluster resilience */}
        <OptimizedSection id="skills" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/40">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center gap-2.5 mb-3">
                  <span className="inline-flex items-center justify-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs font-medium text-foreground">
                    02
                  </span>
                  <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                    Skills &amp; cluster resilience
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  Cluster &amp; Production Tooling
                </h2>
              </div>
              <p className="text-muted-foreground max-w-md text-sm sm:text-base">
                Interactive 3D cluster topology paired with a live resilience chaos simulator and categorized tooling matrix.
              </p>
            </div>
            <SkillCluster skills={SKILL_CATEGORIES} />
          </div>
        </OptimizedSection>

        <Separator />
        <StackMarqueeSection />

        <Separator />
        <LiveOpsReelSection />

        <Separator />
        <DevOpsShowcaseSection />

        <Separator />
        <DevOpsLifecycle />

        <Separator />

        {/* 03 Explore (adamperlis.com 4-column borderless gallery index) */}
        <OptimizedSection id="explore" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/35">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="inline-flex items-center justify-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs font-medium text-foreground">
                  03
                </span>
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                  Explore
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                More across the portfolio
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                The infrastructure systems, technical writing, interactive 3D card pass, and verified engineering background.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {exploreCards.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group flex flex-col h-full justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="rounded-[1.5rem] bg-muted border border-border/80 aspect-[4/3] mb-4 p-6 flex flex-col justify-between overflow-hidden transition-colors group-hover:border-foreground/25">
                        <div className="flex items-center justify-between">
                          <span className="h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center text-foreground">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                            ● active
                          </span>
                        </div>

                        <div className="font-mono text-xs text-muted-foreground">
                          /{item.title.toLowerCase().replace(/\s+/g, "-")}
                        </div>
                      </div>

                      <div className="flex items-baseline gap-2 mb-1.5">
                        <h3 className="font-semibold text-base text-foreground group-hover:underline underline-offset-4">
                          {item.title}
                        </h3>
                        <span className="text-xs font-mono text-muted-foreground">
                          · {item.meta}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        {item.summary}
                      </p>
                    </div>

                    <div className="space-y-3 mt-auto">
                      <div className="flex flex-wrap gap-1.5">
                        {item.chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-mono text-foreground"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                        <span>{item.cta}</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </OptimizedSection>

        <Separator />
        <AboutSection />

        <Separator />

        <OptimizedSection id="experience" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/35">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14">
              <div className="inline-flex items-center justify-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs font-medium text-foreground mb-3">
                Experience &amp; Timeline
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                Engineering Experience
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
                Production Kubernetes operations, GitOps delivery, and cloud infrastructure automation.
              </p>
            </div>
            <ExperiencePipeline experiences={EXPERIENCES} />
          </div>
        </OptimizedSection>

        <Separator />
        <CertificationsSection />

        <Separator />
        <ContactSection />

        <ClosingCtaSection />

        <StatusFooter />

        <ScrollToTopButton />
      </main>
    </div>
  )
}
