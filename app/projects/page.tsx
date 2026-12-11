import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Github } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StatusFooter } from "@/components/StatusFooter"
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
          <div className="mb-8">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>

          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold mb-4">Technical Projects</h1>
            <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full" />
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              DevOps and full-stack platforms demonstrating Infrastructure as Code, CI/CD automation, and containerized architecture.
            </p>
          </div>

          <div className="space-y-10">
            {PROJECTS.map((project) => (
              <Card
                key={project.slug}
                className="overflow-hidden border-border/80 bg-card/85 backdrop-blur-xl rounded-3xl hover:shadow-2xl transition-all duration-300"
              >
                <div className="grid md:grid-cols-2">
                  <div className="relative min-h-[260px] bg-muted/40 border-b md:border-b-0 md:border-r border-border/60">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5 sm:p-8 min-w-0">
                    <CardHeader className="p-0 mb-4">
                      <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400 mb-1">
                        {project.architectureTag}
                      </div>
                      <CardTitle className="text-2xl">{project.title}</CardTitle>
                      <CardDescription className="text-base">{project.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 space-y-6">
                      <div>
                        <h2 className="font-semibold text-sm mb-2">Key Features</h2>
                        <ul className="space-y-1.5">
                          {project.features.map((feature) => (
                            <li key={feature} className="text-sm text-muted-foreground flex items-start">
                              <span className="text-cyan-500 mr-2">•</span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {project.tech.map((tech) => (
                          <Badge key={tech} variant="secondary" className="font-mono text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-block">
                        <Button className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
                          <Github className="mr-2 h-4 w-4" />
                          View Repository
                        </Button>
                      </a>
                    </CardContent>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <StatusFooter />
    </div>
  )
}
