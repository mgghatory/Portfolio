"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Home,
  Search,
  Terminal,
  IdCard,
  Github,
  Linkedin,
  FileText,
  Compass,
  FolderGit2,
  BookOpen,
  Sparkles,
  X,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { SoundToggle } from "./SoundToggle";
import { useUiSound } from "@/components/SoundProvider";
import { scrollToTarget } from "@/components/SmoothScroll";
import { PROFILE, PROJECTS } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { BusinessCardDialog } from "@/components/business-card/BusinessCardDialog";
import type { KubeOrbMode } from "@/components/three/KubeOrb";

const KubeOrb = dynamic(
  () => import("@/components/three/KubeOrb").then((m) => m.KubeOrb),
  { ssr: false },
);

const PERCH_STATES: Array<{ mode: KubeOrbMode; note: string }> = [
  { mode: "chrome", note: "KubeOrb · All pods healthy" },
  { mode: "gitops", note: "GitOps · ArgoCD synced HEAD" },
  { mode: "iac", note: "IaC · Terraform state locked" },
  { mode: "pager", note: "Ops · 0 firing alerts" },
];

export interface NavPostItem {
  slug: string;
  title: string;
  tags: string[];
}

const MENU_LINKS = [
  { num: "01", name: "Home", href: "#hero", sectionId: "hero" },
  { num: "02", name: "Infrastructure & Work", href: "#projects", sectionId: "projects" },
  { num: "03", name: "Skills & Cluster", href: "#skills", sectionId: "skills" },
  { num: "04", name: "Blueprints", href: "#blueprints", sectionId: "blueprints" },
  { num: "05", name: "Writing & Blog", href: "/blog", sectionId: "blog" },
  { num: "06", name: "Business Card", href: "/card", sectionId: "card" },
  { num: "07", name: "Contact", href: "#contact", sectionId: "contact" },
];

const PILL_SURFACE_CLASS =
  "pointer-events-auto inline-flex items-center justify-center rounded-full border border-black/[0.06] dark:border-white/[0.09] bg-white/80 dark:bg-[#181816]/80 text-foreground backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(0,0,0,0.18)] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.6)] hover:bg-white dark:hover:bg-[#1C1C1A] hover:scale-[1.04] hover:shadow-[0_10px_28px_-10px_rgba(0,0,0,0.28)] transition-all duration-200 focus-visible:outline-none";

export default function Navbar({ posts = [] }: { posts?: NavPostItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { playGlassTap } = useUiSound();

  const [activeSection, setActiveSection] = useState("hero");
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [cardDialogOpen, setCardDialogOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [perchIdx, setPerchIdx] = useState(0);
  const [showPerchNote, setShowPerchNote] = useState(false);

  // Perch KubeOrb beside navbar pills when scrolled past Hero on home route
  useEffect(() => {
    if (pathname !== "/") {
      setPastHero(false);
      return;
    }
    const updateScroll = () => {
      setPastHero(window.scrollY > 420);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, [pathname]);

  useEffect(() => {
    if (!showPerchNote) return;
    const timer = window.setTimeout(() => setShowPerchNote(false), 3200);
    return () => window.clearTimeout(timer);
  }, [showPerchNote, perchIdx]);

  const cyclePerchMode = useCallback(() => {
    playGlassTap();
    setPerchIdx((prev) => (prev + 1) % PERCH_STATES.length);
    setShowPerchNote(true);
  }, [playGlassTap]);

  const toggleMenu = useCallback(() => {
    playGlassTap();
    setMenuOpen((prev) => !prev);
  }, [playGlassTap]);

  const closeMenu = useCallback(() => {
    playGlassTap();
    setMenuOpen(false);
  }, [playGlassTap]);

  const hideTopBar = pathname?.startsWith("/blog");

  // Active section spy on home route
  useEffect(() => {
    if (pathname?.startsWith("/blog")) {
      setActiveSection("blog");
      return;
    }
    if (pathname === "/card") {
      setActiveSection("card");
      return;
    }
    if (pathname !== "/") return;

    const sectionIds = ["hero", "projects", "skills", "blueprints", "explore", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  // Global keyboard shortcuts (⌘K/Ctrl+K, Escape closes menu, devops:open-card)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape" && menuOpen) {
        e.preventDefault();
        setMenuOpen(false);
      }
    };
    const onOpenCard = () => setCardDialogOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("devops:open-card", onOpenCard);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("devops:open-card", onOpenCard);
    };
  }, [menuOpen]);

  // Lock body scroll while the 28px-rounded Menu overlay is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  const navigateToHref = useCallback(
    (href: string) => {
      setMenuOpen(false);
      setCommandOpen(false);

      if (href.startsWith("#")) {
        const targetId = href.slice(1);
        setActiveSection(targetId);
        if (pathname === "/") {
          scrollToTarget(href);
        } else {
          router.push(`/${href}`);
        }
        return;
      }

      if (href.startsWith("/")) {
        router.push(href);
        return;
      }

      window.open(href, "_blank", "noopener,noreferrer");
    },
    [pathname, router]
  );

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      navigateToHref(href);
    } else {
      setMenuOpen(false);
    }
  };

  const openDevOpsShell = () => {
    setMenuOpen(false);
    setCommandOpen(false);
    window.dispatchEvent(new CustomEvent("devops:open-terminal"));
  };

  const openBusinessCard = () => {
    setMenuOpen(false);
    setCommandOpen(false);
    setCardDialogOpen(true);
  };

  const replayIntro = () => {
    setMenuOpen(false);
    setCommandOpen(false);
    window.dispatchEvent(new CustomEvent("devops:replay-intro"));
  };

  return (
    <>
      {!hideTopBar && (
        <header className="fixed top-4 inset-x-0 z-50 px-3 flex justify-center pointer-events-none">
          <nav
            aria-label="Primary navigation controls"
            className="flex items-center gap-1.5"
          >
            {/* 1. Home Pill */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/"
                  onClick={(e) => handleLinkClick(e, "#hero")}
                  aria-label="Home"
                  className={cn(PILL_SURFACE_CLASS, "h-9 w-9")}
                >
                  <Home className="h-4 w-4" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom">Home</TooltipContent>
            </Tooltip>

            {/* 2. Sound Pill */}
            <div className={cn(PILL_SURFACE_CLASS, "h-9 w-9")}>
              <SoundToggle className="h-9 w-9 hover:bg-transparent" />
            </div>

            {/* 3. Theme Pill */}
            <div className={cn(PILL_SURFACE_CLASS, "h-9 w-9")}>
              <ThemeToggle className="h-9 w-9 hover:bg-transparent" />
            </div>

            {/* 4. Business Card Pill */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setCardDialogOpen(true)}
                  aria-label="Digital Business Card"
                  className={cn(PILL_SURFACE_CLASS, "h-9 w-9")}
                >
                  <IdCard className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Digital Business Card</TooltipContent>
            </Tooltip>

            {/* 5. Menu Trigger Pill */}
            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={menuOpen}
              aria-controls="site-menu-modal"
              aria-label="Open navigation menu"
              className={cn(
                PILL_SURFACE_CLASS,
                "h-9 px-3.5 gap-2 text-xs font-medium cursor-pointer"
              )}
            >
              <span className="flex flex-col gap-[3.5px] w-3.5" aria-hidden="true">
                <span className="h-[1.5px] w-full rounded-full bg-current" />
                <span className="h-[1.5px] w-full rounded-full bg-current" />
              </span>
              <span className="hidden sm:inline">Menu</span>
            </button>

            {/* 6. Perched Travelling KubeOrb (appears after scrolling past Hero) */}
            <AnimatePresence>
              {pastHero && !menuOpen && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                  transition={{ duration: 0.22 }}
                  className={cn(PILL_SURFACE_CLASS, "h-9 w-9 p-0 overflow-hidden")}
                >
                  <KubeOrb
                    size={34}
                    mode={PERCH_STATES[perchIdx]?.mode ?? "chrome"}
                    onClick={cyclePerchMode}
                    ariaLabel="Perched KubeOrb guide — click to cycle mode"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </nav>

          {/* Compact floating perch status readout */}
          <AnimatePresence>
            {pastHero && !menuOpen && showPerchNote && (
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="fixed top-15 left-1/2 -translate-x-1/2 pointer-events-none z-50 rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/92 dark:bg-[#181816]/92 backdrop-blur-xl px-3.5 py-1 font-mono text-[11px] text-foreground shadow-md whitespace-nowrap"
              >
                {PERCH_STATES[perchIdx]?.note}
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      )}

      {/* adamperlis.com 28px-Rounded Full-Canvas Editorial Menu Modal */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Site Navigation Menu"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeMenu}
            className="fixed inset-0 z-[95] bg-black/25 dark:bg-black/60 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.97, y: 10 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.98, y: 6 }
              }
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-[1.75rem] bg-popover text-popover-foreground border border-black/[0.06] dark:border-white/[0.1] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.35)] p-5 sm:p-8 flex flex-col justify-between gap-6"
            >
              {/* Menu Top Bar: Docked KubeOrb + DevOps Commentary + Search ⌘K + Close × */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <KubeOrb size={40} mode="gitops" ariaLabel="Docked KubeOrb navigation companion" />
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-foreground truncate">
                      kubectl get route — where to next?
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                        {PROFILE.cloudRegion}
                      </span>
                      <span>·</span>
                      <span className="truncate">{PROFILE.name}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setMenuOpen(false);
                      setCommandOpen(true);
                    }}
                    className="h-8 rounded-full px-3 gap-2 font-mono text-xs"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Search</span>
                    <kbd className="text-[10px] text-muted-foreground">⌘K</kbd>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={closeMenu}
                    aria-label="Close navigation menu"
                    className="h-8 w-8 rounded-full"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Numbered Navigation List (22px -> 28px) */}
              <nav aria-label="Directory Navigation" className="flex flex-col py-1">
                {MENU_LINKS.map((link) => {
                  const isActive = activeSection === link.sectionId;
                  const resolvedHref = link.href.startsWith("#")
                    ? `/${link.href}`
                    : link.href;

                  return (
                    <Link
                      key={link.name}
                      href={resolvedHref}
                      onClick={(e) => handleLinkClick(e, link.href)}
                      className={cn(
                        "group flex items-baseline justify-between py-2.5 border-b border-border/70 last:border-b-0 transition-colors",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-[13px] tabular-nums text-[var(--color-faint)] group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          {link.num}
                        </span>
                        <span className="text-[22px] sm:text-[28px] leading-[1.25] font-medium tracking-[-0.02em]">
                          {link.name}
                        </span>
                      </span>

                      <span className="font-mono text-xs text-muted-foreground group-hover:text-foreground transition-transform group-hover:translate-x-0.5">
                        {isActive ? "●" : "→"}
                      </span>
                    </Link>
                  );
                })}
              </nav>

              {/* Bottom Bar: Social ↗ Links + Shell + Replay */}
              <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                  {PROFILE.cvUrl && (
                    <a
                      href={PROFILE.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground transition-colors"
                    >
                      Resume ↗
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={openBusinessCard}
                    className="h-7 rounded-full px-3 text-[11px] font-mono gap-1.5"
                  >
                    <IdCard className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
                    Card Modal
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={openDevOpsShell}
                    className="h-7 rounded-full px-3 text-[11px] font-mono gap-1.5"
                  >
                    <Terminal className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
                    Shell
                  </Button>
                  <button
                    type="button"
                    onClick={replayIntro}
                    className="font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
                  >
                    $ npx start @muhammadgamal
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global ⌘K Quick Command Palette */}
      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Jump to section, project, blog post, or action..." />
        <CommandList>
          <CommandEmpty>No matching results found.</CommandEmpty>

          <CommandGroup heading="Navigation">
            {MENU_LINKS.map((link) => (
              <CommandItem
                key={link.name}
                value={`nav ${link.num} ${link.name}`}
                onSelect={() => navigateToHref(link.href)}
              >
                <Compass className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 mr-1.5">
                  {link.num}
                </span>
                <span>{link.name}</span>
                <CommandShortcut>{link.href}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Infrastructure Projects">
            {PROJECTS.map((project) => (
              <CommandItem
                key={project.slug}
                value={`project ${project.title} ${project.architectureTag} ${project.tech.join(" ")}`}
                onSelect={() => navigateToHref("#projects")}
              >
                <FolderGit2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <span className="truncate">{project.title}</span>
                <CommandShortcut>{project.architectureTag}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>

          {posts.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Technical Blog">
                {posts.map((post) => (
                  <CommandItem
                    key={post.slug}
                    value={`blog ${post.title} ${post.tags.join(" ")}`}
                    onSelect={() => navigateToHref(`/blog/${post.slug}`)}
                  >
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{post.title}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          <CommandSeparator />

          <CommandGroup heading="Quick Actions">
            <CommandItem
              value="action digital business card export png vcard"
              onSelect={openBusinessCard}
            >
              <IdCard className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>Open Business Card</span>
              <CommandShortcut>Card</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action devops terminal shell cli"
              onSelect={openDevOpsShell}
            >
              <Terminal className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>Open Interactive DevOps Shell</span>
              <CommandShortcut>CLI</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action replay splash intro audio animation"
              onSelect={replayIntro}
            >
              <Sparkles className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>Replay Intro</span>
              <CommandShortcut>Intro</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action github profile"
              onSelect={() => navigateToHref(PROFILE.github)}
            >
              <Github className="h-4 w-4 text-muted-foreground" />
              <span>GitHub Profile ↗</span>
              <CommandShortcut>External</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action linkedin profile"
              onSelect={() => navigateToHref(PROFILE.linkedin)}
            >
              <Linkedin className="h-4 w-4 text-muted-foreground" />
              <span>LinkedIn Profile ↗</span>
              <CommandShortcut>External</CommandShortcut>
            </CommandItem>
            {PROFILE.cvUrl && (
              <CommandItem
                value="action resume cv download"
                onSelect={() => navigateToHref(PROFILE.cvUrl)}
              >
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span>View Resume / CV ↗</span>
                <CommandShortcut>PDF</CommandShortcut>
              </CommandItem>
            )}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* Global Interactive Digital Business Card Dialog */}
      <BusinessCardDialog
        open={cardDialogOpen}
        onOpenChange={setCardDialogOpen}
      />
    </>
  );
}
