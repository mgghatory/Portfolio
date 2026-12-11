import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ContactSection } from "@/components/sections/ContactSection"
import { StatusFooter } from "@/components/StatusFooter"
import { PROFILE } from "@/data/portfolio"

export const metadata: Metadata = {
  title: `Contact | ${PROFILE.name}`,
  description: "Get in touch with Muhammad Gamal for DevOps and cloud engineering opportunities.",
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-20 sm:pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>

      <ContactSection />
      <StatusFooter />
    </div>
  )
}
