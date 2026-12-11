import type { Metadata } from "next"
import Link from "next/link"
import { Github, Globe, Linkedin, Mail } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { PlayfulBusinessCard } from "@/components/business-card/PlayfulBusinessCard"
import { StatusFooter } from "@/components/StatusFooter"
import { PROFILE } from "@/data/portfolio"

export const metadata: Metadata = {
  title: `Digital Business Card | ${PROFILE.name}`,
  description: `${PROFILE.name} — ${PROFILE.role}. Interactive digital pass, QR verification, and high-DPI PNG export.`,
}

export default function CardPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-20 sm:pt-24 flex flex-col">
      <main className="flex-1 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Breadcrumb className="mb-8">
            <BreadcrumbList className="font-mono text-xs">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Card</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="text-center mb-10">
            <Badge variant="outline" className="font-mono text-xs mb-3">
              {"// SHAREABLE ENGINEERING PASS"}
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
              {PROFILE.name}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
              {PROFILE.role} · Drag to spin 360°, click to flip, scan the QR pass, or download a crisp 3x PNG.
            </p>
          </div>

          <Card className="border-border bg-card/75 backdrop-blur-xl p-5 sm:p-10 mb-8">
            <CardContent className="p-0">
              <PlayfulBusinessCard />
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto">
            <Button variant="outline" size="sm" className="font-mono text-xs gap-1.5" asChild>
              <Link href="/">
                <Globe className="h-3.5 w-3.5 text-primary" />
                <span>Portfolio</span>
              </Link>
            </Button>
            <Button variant="outline" size="sm" className="font-mono text-xs gap-1.5" asChild>
              <a href={`mailto:${PROFILE.email}`}>
                <Mail className="h-3.5 w-3.5 text-primary" />
                <span>Email</span>
              </a>
            </Button>
            <Button variant="outline" size="sm" className="font-mono text-xs gap-1.5" asChild>
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            </Button>
            <Button variant="outline" size="sm" className="font-mono text-xs gap-1.5" asChild>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                <Linkedin className="h-3.5 w-3.5" />
                <span>LinkedIn</span>
              </a>
            </Button>
          </div>
        </div>
      </main>

      <StatusFooter />
    </div>
  )
}
