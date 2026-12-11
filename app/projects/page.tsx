import type { Metadata } from "next"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { ProjectInteractiveCard } from "@/components/ProjectInteractiveCard"
import { StatusFooter } from "@/components/StatusFooter"
import { getArchitectureBySlug } from "@/data/architectures"
import { PROFILE, PROJECTS } from "@/data/portfolio"

export const metadata: Metadata = {
  title: `Projects | ${PROFILE.name}`,
  description: "Cloud infrastructure, Kubernetes, and full-stack DevOps engineering projects.",
}

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-20 sm:pt-24">
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb className="mb-8">
            <BreadcrumbList className="font-mono text-xs">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Projects</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="text-center mb-14">
            <Badge variant="outline" className="font-mono text-xs mb-3">
              {"// ARCHITECTURE & INFRASTRUCTURE"}
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
              Technical Projects
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              DevOps and full-stack platforms demonstrating Infrastructure as Code, CI/CD automation, and interactive system topologies.
            </p>
          </div>

          <div className="space-y-8">
            {PROJECTS.map((project) => (
              <ProjectInteractiveCard
                key={project.slug}
                project={project}
                architecture={getArchitectureBySlug(project.slug)}
              />
            ))}
          </div>
        </div>
      </section>

      <StatusFooter />
    </div>
  )
}
