"use client"

import { Fragment, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { ArrowLeft, Calendar, Clock, User, Share2, BookOpen, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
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
    () =>
      post.contentHtml.split(
        /(<div data-interactive="[a-z0-9-]+"><\/div>|<figure[^>]*data-rehype-pretty-code-figure[\s\S]*?<\/figure>)/g,
      ),
    [post.contentHtml],
  )

  // Fallback for any standalone <pre> blocks not wrapped in <figure data-rehype-pretty-code-figure>
  useEffect(() => {
    const container = articleBodyRef.current
    if (!container) return

    const pres = Array.from(container.querySelectorAll("pre")).filter(
      (pre) => !pre.closest("[data-shiki-wrapped='1']"),
    )
    const cleanups: Array<() => void> = []

    pres.forEach((pre) => {
      if (pre.dataset.copyEnhanced === "1") return
      pre.dataset.copyEnhanced = "1"
      pre.style.position = "relative"

      const btn = document.createElement("button")
      btn.type = "button"
      btn.textContent = "Copy"
      btn.className =
        "absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg text-[11px] font-mono liquid-glass-pill text-foreground border hover:border-primary/50 hover:text-primary transition-colors"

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

      <nav className="sticky top-0 liquid-glass-elevated z-50 border-b">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 flex justify-between items-center gap-2 h-16">
          <Button variant="ghost" size="sm" className="px-2.5 sm:px-3" asChild>
            <Link href="/blog">
              <ArrowLeft className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Back to Blog</span>
              <span className="sm:hidden ml-1.5">Back</span>
            </Link>
          </Button>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <SoundToggle />
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsShareOpen(true)}
              className="ml-0.5 sm:ml-1 px-2.5 sm:px-3"
            >
              <Share2 className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Share</span>
            </Button>
          </div>
        </div>
      </nav>

      <article className="pb-20">
        <header className="px-4 sm:px-6 lg:px-8 py-10 bg-muted/30 border-b border-border">
          <div className="max-w-6xl mx-auto">
            <Breadcrumb className="mb-6">
              <BreadcrumbList className="font-mono text-xs">
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/blog">Blog</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="truncate max-w-[220px] sm:max-w-md">
                    {post.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="font-mono">
                  {tag}
                </Badge>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-6 leading-tight max-w-4xl">
              {post.title}
            </h1>

            <Separator className="mb-5" />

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
            className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-border shadow-xl bg-[#efece4]"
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

                if (segment.startsWith("<figure") && segment.includes("data-rehype-pretty-code-figure")) {
                  return (
                    <ShikiCodeBlock
                      key={`code-${idx}`}
                      html={segment}
                      onCopy={playTick}
                    />
                  )
                }

                return (
                  <Fragment key={`prose-${idx}`}>
                    <div
                      className="prose prose-stone dark:prose-invert prose-lg max-w-none prose-headings:font-display prose-headings:tracking-tight prose-p:leading-[1.75] prose-pre:rounded-xl prose-pre:border prose-pre:border-border prose-pre:bg-muted/70 dark:prose-pre:bg-[#141413] prose-pre:text-foreground prose-pre:p-4 prose-pre:pr-16 prose-headings:scroll-mt-24 prose-a:text-foreground"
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
                  <Link key={rel.slug} href={`/blog/${rel.slug}`} className="block group">
                    <Card className="h-full liquid-glass hover:border-primary/50 transition-all">
                      <CardHeader>
                        <CardTitle className="text-base group-hover:text-primary transition-colors">
                          {rel.title}
                        </CardTitle>
                        <p className="text-xs font-mono text-muted-foreground">{rel.readTime}</p>
                      </CardHeader>
                    </Card>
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

function ShikiCodeBlock({ html, onCopy }: { html: string; onCopy: () => void }) {
  const [copied, setCopied] = useState(false)
  const blockRef = useRef<HTMLDivElement>(null)

  const handleCopy = async () => {
    const codeText =
      blockRef.current?.querySelector("code")?.textContent ??
      blockRef.current?.querySelector("pre")?.textContent ??
      ""
    try {
      await navigator.clipboard.writeText(codeText)
      onCopy()
      setCopied(true)
      toast.success("Code copied to clipboard")
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error("Unable to copy code")
    }
  }

  return (
    <div
      ref={blockRef}
      data-shiki-wrapped="1"
      className="relative group my-6 overflow-hidden rounded-2xl border liquid-glass"
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-border/70 bg-background/40">
        <span className="font-mono text-[11px] text-muted-foreground uppercase tracking-wider">
          code
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          aria-label="Copy code block"
          className="h-7 px-2.5 font-mono text-[11px] gap-1.5 rounded-lg"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-500" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </Button>
      </div>
      <div
        className="prose prose-stone dark:prose-invert prose-lg max-w-none prose-pre:my-0 prose-pre:rounded-none prose-pre:border-0 prose-pre:bg-transparent dark:prose-pre:bg-[#141413]/90 prose-pre:text-foreground prose-pre:p-4"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
