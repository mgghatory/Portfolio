import type { Metadata } from "next"
import Link from "next/link"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { AboutSection } from "@/components/sections/AboutSection"
import { CertificationsSection } from "@/components/sections/CertificationsSection"
import { StatusFooter } from "@/components/StatusFooter"
import { PROFILE } from "@/data/portfolio"

export const metadata: Metadata = {
  title: `About | ${PROFILE.name}`,
  description: PROFILE.tagline,
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-20 sm:pt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb>
          <BreadcrumbList className="font-mono text-xs">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>About</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <AboutSection />
      <CertificationsSection />
      <StatusFooter />
    </div>
  )
}
