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
        <Breadcrumb>
          <BreadcrumbList className="font-mono text-xs">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Contact</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ContactSection />
      <StatusFooter />
    </div>
  )
}
