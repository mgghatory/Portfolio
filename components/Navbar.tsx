"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X, Github, Linkedin } from "lucide-react"
import { PROFILE } from "@/data/portfolio"
import { scrollToTarget } from "@/components/SmoothScroll"
import { ThemeToggle } from "@/components/ThemeToggle"
import { SoundToggle } from "@/components/SoundToggle"
import { Boop } from "@/components/Boop"

const navLinks = [
  { name: "About", href: "#about", sectionId: "about" },
  { name: "Experience", href: "#experience", sectionId: "experience" },
  { name: "Projects", href: "#projects", sectionId: "projects" },
  { name: "Skills", href: "#skills", sectionId: "skills" },
  { name: "Blog", href: "/blog", sectionId: "blog" },
  { name: "Contact", href: "#contact", sectionId: "contact" },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [activeSection, setActiveSection] = useState<string>("")
  const [hidden, setHidden] = useState(false)

  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0
    if (latest > previous && latest > 160 && !mobileMenuOpen) {
      setHidden(true)
    } else {
      setHidden(false)
    }
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock body scroll and close on Escape while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [mobileMenuOpen])

  // Active section spy when on the home page
  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection(pathname?.startsWith("/blog") ? "blog" : "")
      return
    }

    const sectionIds = ["about", "experience", "projects", "skills", "contact"]
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px" },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("#")) return
      e.preventDefault()
      setMobileMenuOpen(false)
      if (pathname === "/") {
        scrollToTarget(href)
      } else {
        router.push(`/${href}`)
      }
    },
    [pathname, router],
  )

  if (!mounted) return null
  if (pathname?.startsWith("/blog")) return null

  return (
    <>
      {/* Desktop Centered Floating Navbar */}
      <div className="fixed top-5 inset-x-0 z-50 hidden lg:flex justify-center pointer-events-none px-4">
        <motion.nav
          aria-label="Primary navigation"
          variants={{
            visible: { y: 0, opacity: 1 },
            hidden: { y: -100, opacity: 0 },
          }}
          initial="visible"
          animate={hidden ? "hidden" : "visible"}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="pointer-events-auto"
        >
          <div className="flex items-center gap-2 p-1.5 bg-white/75 dark:bg-slate-950/75 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-full shadow-lg shadow-slate-900/5 dark:shadow-black/40">
            <Boop rotation={12} scale={1.08}>
              <Link
                href="/"
                aria-label="Home"
                className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-bold text-sm shadow-md"
              >
                {PROFILE.initials}
              </Link>
            </Boop>

            <div className="w-px h-5 bg-border mx-1" />

            <div
              className="flex items-center gap-0.5 relative"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {navLinks.map((link, index) => {
                const isActive =
                  (link.href === "/blog" && pathname?.startsWith("/blog")) ||
                  (link.href !== "/blog" && activeSection === link.sectionId) ||
                  pathname === `/${link.sectionId}`
                const resolvedHref = link.href.startsWith("#") && pathname !== "/" ? `/${link.href}` : link.href

                return (
                  <MagneticNavItem key={link.name}>
                    <Link
                      href={resolvedHref}
                      aria-current={isActive ? (link.href.startsWith("#") ? "location" : "page") : undefined}
                      onMouseEnter={() => setHoveredIndex(index)}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className={`relative px-3.5 py-2 text-sm font-medium transition-colors rounded-full z-10 inline-block ${
                        isActive
                          ? "text-blue-600 dark:text-cyan-400"
                          : "text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-cyan-400"
                      }`}
                    >
                      <span className="relative z-10">{link.name}</span>
                      {(hoveredIndex === index || (hoveredIndex === null && isActive)) && (
                        <motion.div
                          layoutId="nav-pill"
                          className="absolute inset-0 bg-slate-200/75 dark:bg-white/10 rounded-full -z-0"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                        />
                      )}
                    </Link>
                  </MagneticNavItem>
                )
              })}
            </div>

            <div className="w-px h-5 bg-border mx-1" />

            <div className="flex items-center gap-1 pr-0.5">
              <SoundToggle />
              <ThemeToggle />
            </div>
          </div>
        </motion.nav>
      </div>

      {/* Mobile Full-Width Responsive Top Bar */}
      <header className="lg:hidden fixed top-3 inset-x-3 z-50">
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-full bg-white/85 dark:bg-slate-950/85 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-lg">
          <Link
            href="/"
            aria-label="Home"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 min-w-0 pr-1"
          >
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-bold text-xs shrink-0 shadow-sm">
              {PROFILE.initials}
            </span>
            <span className="text-xs sm:text-sm font-semibold truncate text-foreground">
              {PROFILE.name}
            </span>
          </Link>

          <div className="flex items-center gap-1 shrink-0">
            <SoundToggle />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="rounded-full w-9 h-9"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-background/95 backdrop-blur-2xl flex flex-col items-center justify-center gap-3 px-6 pb-8 pt-20 overflow-y-auto overscroll-contain lg:hidden"
          >
            {navLinks.map((link, i) => {
              const resolvedHref = link.href.startsWith("#") && pathname !== "/" ? `/${link.href}` : link.href
              const isActive =
                (link.href === "/blog" && pathname?.startsWith("/blog")) ||
                (link.href !== "/blog" && activeSection === link.sectionId) ||
                pathname === `/${link.sectionId}`
              return (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="w-full max-w-xs"
                >
                  <Link
                    href={resolvedHref}
                    aria-current={isActive ? (link.href.startsWith("#") ? "location" : "page") : undefined}
                    className="flex items-center justify-center w-full min-h-[48px] rounded-2xl text-xl font-bold hover:bg-muted/70 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
                    onClick={(e) => {
                      if (link.href.startsWith("#")) {
                        handleNavClick(e, link.href)
                      } else {
                        setMobileMenuOpen(false)
                      }
                    }}
                  >
                    {link.name}
                  </Link>
                </motion.div>
              )
            })}
            <div className="flex gap-4 pt-6">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="p-3.5 rounded-full bg-muted hover:bg-muted/80 transition-colors"
              >
                <Github size={20} />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="p-3.5 rounded-full bg-muted hover:bg-muted/80 transition-colors"
              >
                <Linkedin size={20} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function MagneticNavItem({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current) return
    const { clientX, clientY } = e
    const { height, width, left, top } = ref.current.getBoundingClientRect()
    setPosition({
      x: (clientX - (left + width / 2)) * 0.3,
      y: (clientY - (top + height / 2)) * 0.3,
    })
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={() => setPosition({ x: 0, y: 0 })}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 200, damping: 18, mass: 0.15 }}
    >
      {children}
    </motion.div>
  )
}
