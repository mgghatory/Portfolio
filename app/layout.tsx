import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { SoundProvider } from "@/components/SoundProvider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DevOpsTerminal } from "@/components/DevOpsTerminal"
import { SplashIntro } from "@/components/SplashIntro"
import Navbar from "@/components/Navbar"
import { getAllPosts } from "@/lib/blog"
import { PROFILE } from "@/data/portfolio"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display-sans",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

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
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#090d16" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const navPosts = getAllPosts().map(({ slug, title, tags }) => ({
    slug,
    title,
    tags,
  }))

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <SoundProvider>
            <TooltipProvider delayDuration={200}>
              <SplashIntro />
              <DevOpsTerminal />
              <Navbar posts={navPosts} />
              {children}
              <Toaster richColors position="bottom-right" />
            </TooltipProvider>
          </SoundProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
