"use client"

import { Fragment, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Calendar, Clock, User, Share2, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LazyImage } from "@/components/LazyImage"
import { SharePopup } from "@/components/SharePopup"
import { ScrollProgress } from "@/components/ScrollProgress"
import { ThemeToggle } from "@/components/ThemeToggle"
import { SoundToggle } from "@/components/SoundToggle"
import { useUiSound } from "@/components/SoundProvider"
import { ArgoCdDriftSimulator } from "@/components/blog/ArgoCdDriftSimulator"
import { SealedSecretsVisualizer } from "@/components/blog/SealedSecretsVisualizer"
import { TableOfContents } from "@/components/blog/TableOfContents"
import { ArticleKudos } from "@/components/blog/ArticleKudos"
import type { BlogPost, BlogPostMeta } from "@/lib/blog"

interface BlogArticleClientProps {
  post: BlogPost
  relatedPosts: BlogPostMeta[]
}

export function BlogArticleClient({ post, relatedPosts }: BlogArticleClientProps) {
  const [isShareOpen, setIsShareOpen] = useState(false)
  const { playTick } = useUiSound()
  const articleBodyRef = useRef<HTMLDivElement>(null)

  const contentSegments = useMemo(
    () => post.contentHtml.split(/(<div data-interactive="[a-z0-9-]+"><\/div>)/g),
    [post.contentHtml],
  )

  // Enhance server-rendered Shiki <pre> blocks with clean Copy buttons
  useEffect(() => {
    const container = articleBodyRef.current
    if (!container) return

    const pres = Array.from(container.querySelectorAll("pre"))
    const cleanups: Array<() => void> = []

    pres.forEach((pre) => {
      if (pre.dataset.copyEnhanced === "1") return
      pre.dataset.copyEnhanced = "1"
      pre.style.position = "relative"

      const btn = document.createElement("button")
      btn.type = "button"
      btn.textContent = "Copy"
      btn.className =
        "absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-800/85 text-slate-200 border border-white/10 hover:bg-cyan-600 hover:text-white transition-colors"

      const onClick = async () => {
        const text = pre.querySelector("code")?.textContent ?? pre.textContent ?? ""
        try {
          await navigator.clipboard.writeText(text)
          playTick()
          btn.textContent = "Copied!"
          window.setTimeout(() => {
            btn.textContent = "Copy"
          }, 1800)
        } catch {
          btn.textContent = "Error"
        }
      }

      btn.addEventListener("click", onClick)
      pre.appendChild(btn)
      cleanups.push(() => {
        btn.removeEventListener("click", onClick)
        btn.remove()
        delete pre.dataset.copyEnhanced
      })
    })

    return () => cleanups.forEach((fn) => fn())
  }, [post.contentHtml, playTick])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ScrollProgress />

      <nav className="sticky top-0 bg-background/85 backdrop-blur-xl z-50 border-b border-border/70">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 flex justify-between items-center gap-2 py-3">
          <Link href="/blog">
            <Button variant="ghost" size="sm" className="px-2.5 sm:px-3">
              <ArrowLeft className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Back to Blog</span>
              <span className="sm:hidden ml-1.5">Back</span>
            </Button>
          </Link>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <SoundToggle />
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={() => setIsShareOpen(true)} className="ml-0.5 sm:ml-1 px-2.5 sm:px-3">
              <Share2 className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Share</span>
            </Button>
          </div>
        </div>
      </nav>

      <article className="pb-20">
        <header className="px-4 sm:px-6 lg:px-8 py-12 bg-muted/35 border-b border-border/60">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map((tag) => (
                <Badge key={tag} className="font-mono">
                  {tag}
                </Badge>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-6 leading-tight max-w-4xl">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground font-mono">
              <div className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                <span>{post.author}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>{post.readTime}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                <span>Interactive DevOps Guide</span>
              </div>
            </div>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 my-10">
          <div
            className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-border shadow-xl bg-slate-100 dark:bg-slate-200/95"
            style={{ viewTransitionName: `blog-cover-${post.slug}` }}
          >
            <LazyImage
              src={post.image}
              alt={post.title}
              width={900}
              height={460}
              className="w-full h-64 sm:h-80 lg:h-96 object-cover"
              priority
            />
          </div>
        </div>

        <div className="px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto grid xl:grid-cols-[minmax(0,1fr)_270px] gap-12">
            <div ref={articleBodyRef} className="min-w-0 max-w-[70ch] w-full mx-auto xl:mx-0">
              {contentSegments.map((segment, idx) => {
                const match = segment.match(/^<div data-interactive="([a-z0-9-]+)"><\/div>$/)
                if (match) {
                  if (match[1] === "argocd-drift") {
                    return <ArgoCdDriftSimulator key={`interactive-${idx}`} />
                  }
                  if (match[1] === "sealed-secrets") {
                    return <SealedSecretsVisualizer key={`interactive-${idx}`} />
                  }
                  return null
                }

                return (
                  <Fragment key={`prose-${idx}`}>
                    <div
                      className="prose prose-slate dark:prose-invert prose-lg max-w-none prose-pre:rounded-xl prose-pre:border prose-pre:border-border prose-pre:bg-slate-100 dark:prose-pre:bg-[#0d1117] prose-pre:text-slate-800 dark:prose-pre:text-slate-200 prose-pre:p-4 prose-pre:pr-16 prose-headings:scroll-mt-24 prose-a:text-blue-600 dark:prose-a:text-cyan-400"
                      dangerouslySetInnerHTML={{ __html: segment }}
                    />
                  </Fragment>
                )
              })}

              <ArticleKudos slug={post.slug} />
            </div>

            <TableOfContents items={post.toc} />
          </div>
        </div>

        {relatedPosts.length > 0 && (
          <section className="px-4 sm:px-6 lg:px-8 pt-16 mt-12 border-t border-border">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {relatedPosts.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="block rounded-2xl border border-border bg-card p-5 hover:border-cyan-500/50 transition-colors"
                  >
                    <h3 className="font-bold mb-1.5">{rel.title}</h3>
                    <p className="text-xs font-mono text-muted-foreground">{rel.readTime}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>

      <SharePopup
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={post.title}
        url={typeof window !== "undefined" ? window.location.href : ""}
        excerpt={post.excerpt}
      />
    </div>
  )
}
