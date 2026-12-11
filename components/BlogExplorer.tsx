"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowLeft, Search, Hash, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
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
        <nav className="border-b border-border/70 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-3.5">
            <Link href="/">
              <Button variant="ghost" size="sm" className="group">
                <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span>Portfolio</span>
              </Button>
            </Link>
            <div className="flex items-center gap-2 font-mono font-bold text-sm tracking-wider">
              <Terminal size={16} className="text-cyan-500" />
              <span>~/BLOG</span>
            </div>
            <div className="flex items-center gap-1">
              <SoundToggle />
              <ThemeToggle />
            </div>
          </div>
        </nav>

        <section className="pt-16 pb-10 px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-mono mb-5">
              <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
              INTERACTIVE ENGINEERING LOGS
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4">
              DevOps Insights
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Explorable guides on Kubernetes, ArgoCD GitOps, Sealed Secrets, Terraform, and cloud-native infrastructure.
            </p>
          </motion.div>
        </section>

        <section className="sticky top-16 z-40 px-4 mb-12">
          <div className="max-w-3xl mx-auto bg-card/85 backdrop-blur-xl border border-border rounded-2xl p-2.5 shadow-lg">
            <div className="flex flex-col md:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search articles, tools, tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-transparent rounded-xl text-sm focus:border-cyan-500/50 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      playClick()
                      setSelectedCategory(cat)
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 pb-28 max-w-7xl mx-auto">
          {filteredPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Hash className="w-10 h-10 mb-3 opacity-30" />
              <p>No matching articles found.</p>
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
