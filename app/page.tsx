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

        <DevOpsLifecycle />

        <DevOpsShowcaseSection />

        <AboutSection />

        <OptimizedSection id="experience" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/35">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Experience</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full" />
            </div>
            <ExperiencePipeline experiences={EXPERIENCES} />
          </div>
        </OptimizedSection>

        <OptimizedSection id="projects" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Technical Projects</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full" />
            </div>
            <div className="relative lg:-mx-8">
              <ProjectsGallery projects={PROJECTS} />
            </div>
          </div>
        </OptimizedSection>

        <OptimizedSection id="skills" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Skills &amp; Kubernetes Cluster</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full mb-4" />
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Interactive 3D cluster topology paired with a live resilience simulator. Inject chaos to watch self-healing in action.
              </p>
            </div>
            <SkillCluster skills={SKILL_CATEGORIES} />
          </div>
        </OptimizedSection>

        <CertificationsSection />

        <ContactSection />

        <StatusFooter />

        <ScrollToTopButton />
      </main>
    </div>
  )
}
