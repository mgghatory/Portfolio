import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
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
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>

      <AboutSection />
      <CertificationsSection />
      <StatusFooter />
    </div>
  )
}
