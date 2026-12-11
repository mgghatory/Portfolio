import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { SoundProvider } from "@/components/SoundProvider"
import SmoothScroll from "@/components/SmoothScroll"
import NoiseOverlay from "@/components/NoiseOverlay"
import { CustomCursor } from "@/components/CustomCursor"
import { DevOpsTerminal } from "@/components/DevOpsTerminal"
import Navbar from "@/components/Navbar"
import { PROFILE } from "@/data/portfolio"
import "./globals.css"

export const metadata: Metadata = {
  title: `${PROFILE.name} - ${PROFILE.role}`,
  description:
    "DevOps Engineer specializing in cloud infrastructure, Kubernetes, GitOps (ArgoCD), CI/CD pipelines, and Terraform automation.",
  authors: [{ name: PROFILE.name }],
  keywords: [
    "DevOps",
    "Cloud Infrastructure",
    "AWS",
    "Kubernetes",
    "ArgoCD",
    "Terraform",
    "Docker",
    "CI/CD",
  ],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(PROFILE.siteUrl),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${PROFILE.name} - ${PROFILE.role}`,
    description: PROFILE.tagline,
    url: PROFILE.siteUrl,
    siteName: `${PROFILE.name} Portfolio`,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} - ${PROFILE.role}`,
    description: PROFILE.tagline,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [{ url: "/cloud-favicon.svg", type: "image/svg+xml" }],
    apple: "/cloud-favicon.svg",
    shortcut: "/cloud-favicon.svg",
  },
  manifest: "/site.webmanifest",
}

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#060913" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className={GeistSans.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <SoundProvider>
            <SmoothScroll />
            <NoiseOverlay />
            <CustomCursor />
            <DevOpsTerminal />
            <Navbar />
            {children}
            <Toaster richColors position="bottom-right" />
          </SoundProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
