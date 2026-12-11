"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowLeft, Search, Hash, Terminal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { BlogCard } from "@/components/BlogCard"
import { ThemeToggle } from "@/components/ThemeToggle"
import { SoundToggle } from "@/components/SoundToggle"
import { useUiSound } from "@/components/SoundProvider"
import type { BlogPostMeta } from "@/lib/blog"

export function BlogExplorer({ posts }: { posts: BlogPostMeta[] }) {
  const { playClick } = useUiSound()
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchTerm, setSearchTerm] = useState("")

  const categories = useMemo(() => {
    const tagSet = new Set<string>()
    posts.forEach((p) => p.tags.forEach((t) => tagSet.add(t)))
    return ["All", ...Array.from(tagSet)]
  }, [posts])

  const filteredPosts = useMemo(() => {
    const query = searchTerm.toLowerCase()
    return posts.filter((post) => {
      const matchesCategory = selectedCategory === "All" || post.tags.includes(selectedCategory)
      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.tags.some((tag) => tag.toLowerCase().includes(query))
      return matchesCategory && matchesSearch
    })
  }, [posts, selectedCategory, searchTerm])

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none opacity-[0.04] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative z-10">
        <nav className="border-b border-border bg-background/80 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
            <Button variant="ghost" size="sm" className="group" asChild>
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span>Portfolio</span>
              </Link>
            </Button>
            <div className="flex items-center gap-2 font-mono font-semibold text-sm tracking-wider">
              <Terminal size={16} className="text-primary" />
              <span>~/BLOG</span>
              <Badge variant="outline" className="hidden sm:inline-flex font-mono text-[10px]">
                ⌘K
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              <SoundToggle />
              <ThemeToggle />
            </div>
          </div>
        </nav>

        <section className="pt-10 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <Breadcrumb className="mb-8">
            <BreadcrumbList className="font-mono text-xs">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Blog</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-4xl mx-auto text-center"
          >
            <Badge
              variant="outline"
              className="gap-2 px-3 py-1 rounded-full font-mono text-xs mb-5 bg-card/80"
            >
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              INTERACTIVE ENGINEERING LOGS
            </Badge>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              DevOps Insights
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Explorable guides on Kubernetes, ArgoCD GitOps, Sealed Secrets, Terraform, and cloud-native infrastructure.
            </p>
          </motion.div>
        </section>

        <section className="sticky top-20 z-40 px-4 mb-10">
          <Card className="max-w-3xl mx-auto bg-card/90 backdrop-blur-xl border-border p-2.5 shadow-lg gap-0">
            <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  aria-label="Search engineering articles"
                  placeholder="Search articles, tools, tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-muted/50 border border-border rounded-lg text-sm focus:border-ring focus:outline-none"
                />
              </div>

              <Separator orientation="vertical" className="hidden md:block h-6" />

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-0.5">
                {categories.map((cat) => (
                  <Button
                    key={cat}
                    type="button"
                    size="sm"
                    variant={selectedCategory === cat ? "default" : "ghost"}
                    onClick={() => {
                      playClick()
                      setSelectedCategory(cat)
                    }}
                    className="h-8 px-3 text-xs font-mono whitespace-nowrap"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </Card>
        </section>

        <section className="px-4 sm:px-6 lg:px-8 pb-28 max-w-7xl mx-auto">
          {filteredPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Hash className="w-10 h-10 mb-3 opacity-30" />
              <p className="font-mono text-sm">No matching articles found.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post, index) => (
                <BlogCard key={post.id} post={post} index={index} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
