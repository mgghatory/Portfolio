"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  Menu,
  Search,
  Terminal,
  IdCard,
  Github,
  Linkedin,
  FileText,
  Compass,
  FolderGit2,
  BookOpen,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { SoundToggle } from "./SoundToggle";
import { scrollToTarget } from "@/components/SmoothScroll";
import { PROFILE, PROJECTS } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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

export interface NavPostItem {
  slug: string;
  title: string;
  tags: string[];
}

const navLinks = [
  { name: "About", href: "#about", sectionId: "about" },
  { name: "Experience", href: "#experience", sectionId: "experience" },
  { name: "Projects", href: "#projects", sectionId: "projects" },
  { name: "Skills", href: "#skills", sectionId: "skills" },
  { name: "Blog", href: "/blog", sectionId: "blog" },
  { name: "Contact", href: "#contact", sectionId: "contact" },
];

export default function Navbar({ posts = [] }: { posts?: NavPostItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [cardDialogOpen, setCardDialogOpen] = useState(false);

  const hideTopBar = pathname?.startsWith("/blog");

  // Track scroll position for glass dock elevation
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section spy on home route, or highlight Blog on /blog routes
  useEffect(() => {
    if (pathname?.startsWith("/blog")) {
      setActiveSection("blog");
      return;
    }
    if (pathname !== "/") return;

    const sectionIds = ["about", "experience", "projects", "skills", "contact"];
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

  // Global keyboard shortcut (⌘K / Ctrl+K) and Digital Business Card modal event
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    const onOpenCard = () => setCardDialogOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("devops:open-card", onOpenCard);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("devops:open-card", onOpenCard);
    };
  }, []);

  const navigateToHref = useCallback(
    (href: string) => {
      setMobileOpen(false);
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
      setMobileOpen(false);
    }
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      setActiveSection("about");
      scrollToTarget("#about");
    } else {
      setMobileOpen(false);
    }
  };

  const openDevOpsShell = () => {
    setMobileOpen(false);
    setCommandOpen(false);
    window.dispatchEvent(new CustomEvent("devops:open-terminal"));
  };

  const openBusinessCard = () => {
    setMobileOpen(false);
    setCommandOpen(false);
    setCardDialogOpen(true);
  };

  return (
    <>
      {!hideTopBar && (
        <header className="fixed top-3 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
          <div
            className={cn(
              "pointer-events-auto relative max-w-5xl mx-auto h-[54px] px-2.5 sm:px-3.5 rounded-2xl border backdrop-blur-xl transition-all duration-300 flex items-center justify-between gap-2",
              scrolled
                ? "bg-card/85 border-border shadow-lg shadow-black/15 dark:shadow-black/40"
                : "bg-card/65 border-border/70 shadow-sm"
            )}
          >
            {/* Subtle 1px specular top edge highlight */}
            <div
              className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {/* Brand Monogram & Availability */}
            <Link
              href="/"
              onClick={handleBrandClick}
              className="group inline-flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
              aria-label={`${PROFILE.name} — Back to top`}
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-mono font-bold text-xs shadow-xs ring-1 ring-white/15 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.03]">
                {PROFILE.initials}
              </span>
              <span className="flex items-center gap-2 min-w-0">
                <span className="font-display font-bold text-sm tracking-tight text-foreground truncate max-w-[140px] sm:max-w-none">
                  {PROFILE.name}
                </span>
                <span
                  className="relative flex h-2 w-2 shrink-0"
                  title="Available for infrastructure & platform engineering"
                >
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 m-auto bg-emerald-500" />
                </span>
              </span>
            </Link>

            {/* Desktop Center Navigation */}
            <NavigationMenu
              viewport={false}
              className="hidden lg:flex flex-none"
            >
              <NavigationMenuList className="gap-0.5">
                {navLinks.map((link) => {
                  const isActive = activeSection === link.sectionId;
                  const resolvedHref = link.href.startsWith("#")
                    ? `/${link.href}`
                    : link.href;

                  return (
                    <NavigationMenuItem key={link.name}>
                      <NavigationMenuLink asChild active={isActive}>
                        <Link
                          href={resolvedHref}
                          onClick={(e) => handleLinkClick(e, link.href)}
                          className={cn(
                            "relative inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isActive
                              ? "text-foreground bg-transparent hover:bg-transparent focus:bg-transparent data-[active=true]:bg-transparent"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/50 focus:bg-muted/50"
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId={
                                prefersReducedMotion
                                  ? undefined
                                  : "navbar-active-pill"
                              }
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0 }
                                  : {
                                      type: "spring",
                                      stiffness: 380,
                                      damping: 30,
                                    }
                              }
                              className="absolute inset-0 rounded-xl bg-primary/12 dark:bg-primary/20 border border-primary/25 pointer-events-none"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{link.name}</span>
                        </Link>
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  );
                })}
              </NavigationMenuList>
            </NavigationMenu>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* ⌘K Command Palette Trigger */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCommandOpen(true)}
                aria-label="Open quick command palette"
                className="h-8 rounded-xl bg-muted/60 hover:bg-accent border border-border/70 px-2 sm:px-2.5 gap-2 text-xs font-mono text-muted-foreground hover:text-foreground"
              >
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline font-sans text-xs">
                  Search
                </span>
                <kbd className="hidden md:inline-flex items-center rounded bg-background/80 px-1.5 py-0.5 text-[10px] font-mono font-medium text-muted-foreground border border-border/60">
                  ⌘K
                </kbd>
              </Button>

              {/* Digital Business Card Trigger */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCardDialogOpen(true)}
                    aria-label="Digital Business Card"
                    className="hidden sm:inline-flex h-8 rounded-xl border-border/70 bg-background/50 hover:bg-accent hover:border-primary/40 hover:text-primary px-2.5 gap-1.5 text-xs font-medium"
                  >
                    <IdCard className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden xl:inline">Card</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  Digital Business Card
                </TooltipContent>
              </Tooltip>

              <Separator
                orientation="vertical"
                className="hidden sm:block h-4 mx-0.5"
              />

              <SoundToggle className="hidden sm:inline-flex h-8 w-8 rounded-xl" />
              <ThemeToggle className="h-8 w-8 rounded-xl" />

              {/* Mobile Navigation Sheet */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation menu"
                    className="lg:hidden h-8 w-8 rounded-xl border border-border/70 bg-muted/50 hover:bg-accent"
                  >
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="w-[86vw] max-w-sm flex flex-col justify-between p-6 bg-card border-l border-border"
                >
                  <div className="space-y-6">
                    <SheetHeader className="text-left p-0 space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-mono font-bold text-sm shadow-xs ring-1 ring-white/15 flex items-center justify-center shrink-0">
                          {PROFILE.initials}
                        </span>
                        <div className="min-w-0">
                          <SheetTitle className="font-display text-base font-bold text-foreground truncate">
                            {PROFILE.name}
                          </SheetTitle>
                          <SheetDescription className="text-xs text-muted-foreground truncate">
                            {PROFILE.role}
                          </SheetDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="font-mono text-[10px] gap-1.5"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {PROFILE.cloudRegion}
                        </Badge>
                      </div>
                    </SheetHeader>

                    <Separator />

                    <nav
                      aria-label="Mobile Navigation"
                      className="flex flex-col gap-1"
                    >
                      {navLinks.map((link) => {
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
                              "group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors border",
                              isActive
                                ? "bg-primary/12 text-foreground border-primary/25"
                                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/60"
                            )}
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className={cn(
                                  "w-1 h-4 rounded-full transition-colors",
                                  isActive
                                    ? "bg-primary"
                                    : "bg-transparent group-hover:bg-border"
                                )}
                                aria-hidden="true"
                              />
                              {link.name}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        );
                      })}
                    </nav>

                    <Separator />

                    <div className="space-y-2">
                      <p className="px-1 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        Quick Actions
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={openBusinessCard}
                        className="w-full justify-start gap-2.5 rounded-xl h-10 text-sm"
                      >
                        <IdCard className="h-4 w-4 text-primary" />
                        Digital Business Card
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={openDevOpsShell}
                        className="w-full justify-start gap-2.5 rounded-xl h-10 text-sm"
                      >
                        <Terminal className="h-4 w-4 text-primary" />
                        Open DevOps Shell
                      </Button>
                      <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-3 py-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          UI Sound Effects
                        </span>
                        <SoundToggle className="h-8 w-8 rounded-xl" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-xl"
                      >
                        <a
                          href={PROFILE.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="GitHub profile"
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-xl"
                      >
                        <a
                          href={PROFILE.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="LinkedIn profile"
                        >
                          <Linkedin className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                    {PROFILE.cvUrl && (
                      <Button
                        asChild
                        variant="secondary"
                        size="sm"
                        className="h-9 rounded-xl gap-1.5 text-xs font-mono"
                      >
                        <a
                          href={PROFILE.cvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Resume
                        </a>
                      </Button>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>
      )}

      {/* Global ⌘K Quick Command Palette */}
      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Jump to section, project, blog post, or action..." />
        <CommandList>
          <CommandEmpty>No matching results found.</CommandEmpty>

          <CommandGroup heading="Navigation">
            {navLinks.map((link) => (
              <CommandItem
                key={link.name}
                value={`nav ${link.name}`}
                onSelect={() => navigateToHref(link.href)}
              >
                <Compass className="h-4 w-4 text-muted-foreground" />
                <span>{link.name}</span>
                <CommandShortcut>
                  {link.href.startsWith("#") ? link.href : "/blog"}
                </CommandShortcut>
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
                <FolderGit2 className="h-4 w-4 text-primary" />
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
              value="action digital business card export png qr"
              onSelect={openBusinessCard}
            >
              <IdCard className="h-4 w-4 text-primary" />
              <span>Open Digital Business Card</span>
              <CommandShortcut>Card</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action devops terminal shell cli"
              onSelect={openDevOpsShell}
            >
              <Terminal className="h-4 w-4 text-primary" />
              <span>Open Interactive DevOps Shell</span>
              <CommandShortcut>CLI</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action replay splash intro audio animation"
              onSelect={() => {
                setCommandOpen(false);
                window.dispatchEvent(new CustomEvent("devops:replay-intro"));
              }}
            >
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Replay Intro</span>
              <CommandShortcut>Intro</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action github profile"
              onSelect={() => navigateToHref(PROFILE.github)}
            >
              <Github className="h-4 w-4 text-muted-foreground" />
              <span>GitHub Profile</span>
              <CommandShortcut>External</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="action linkedin profile"
              onSelect={() => navigateToHref(PROFILE.linkedin)}
            >
              <Linkedin className="h-4 w-4 text-muted-foreground" />
              <span>LinkedIn Profile</span>
              <CommandShortcut>External</CommandShortcut>
            </CommandItem>
            {PROFILE.cvUrl && (
              <CommandItem
                value="action resume cv download"
                onSelect={() => navigateToHref(PROFILE.cvUrl)}
              >
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span>View Resume / CV</span>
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
