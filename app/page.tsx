import Preloader from "@/components/Preloader"
import { ScrollProgress } from "@/components/ScrollProgress"
import { HeroSection } from "@/components/sections/HeroSection"
import { DevOpsLifecycle } from "@/components/DevOpsLifecycle"
import { DevOpsShowcaseSection } from "@/components/sections/DevOpsShowcaseSection"
import { AboutSection } from "@/components/sections/AboutSection"
import { ExperiencePipeline } from "@/components/ExperiencePipeline"
import { ProjectsGallery } from "@/components/ProjectsGallery"
import { SkillCluster } from "@/components/SkillCluster"
import { CertificationsSection } from "@/components/sections/CertificationsSection"
import { ContactSection } from "@/components/sections/ContactSection"
import { ScrollToTopButton } from "@/components/sections/ScrollToTopButton"
import { StatusFooter } from "@/components/StatusFooter"
import { OptimizedSection } from "@/components/OptimizedSection"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { EXPERIENCES, PROJECTS, SKILL_CATEGORIES } from "@/data/portfolio"

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <Preloader />
      <ScrollProgress />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-[110] focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>

      <main id="main-content" role="main">
        <HeroSection />

        <Separator />
        <DevOpsLifecycle />

        <Separator />
        <DevOpsShowcaseSection />

        <Separator />
        <AboutSection />

        <Separator />
        <OptimizedSection id="experience" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/25">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14">
              <Badge variant="outline" className="font-mono text-xs mb-3">
                {"// 01. EXPERIENCE"}
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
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
        <OptimizedSection id="projects" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="font-mono text-xs mb-3">
                {"// 02. ARCHITECTURE & PROJECTS"}
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                Technical Projects
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
                Filter by infrastructure domain or inspect system diagrams and capabilities.
              </p>
            </div>
            <ProjectsGallery projects={PROJECTS} />
          </div>
        </OptimizedSection>

        <Separator />
        <OptimizedSection id="skills" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/25">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="font-mono text-xs mb-3">
                {"// 03. CLUSTER & TOOLING"}
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                Skills &amp; Kubernetes Cluster
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
                Interactive 3D cluster topology paired with a live resilience simulator and categorized tooling matrix.
              </p>
            </div>
            <SkillCluster skills={SKILL_CATEGORIES} />
          </div>
        </OptimizedSection>

        <Separator />
        <CertificationsSection />

        <Separator />
        <ContactSection />

        <StatusFooter />

        <ScrollToTopButton />
      </main>
    </div>
  )
}
