"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { Calendar, Clock, ArrowUpRight, Share2 } from "lucide-react"
import { LazyImage } from "./LazyImage"
import { SharePopup } from "./SharePopup"
import type { BlogPostMeta } from "@/lib/blog"

interface BlogCardProps {
  post: BlogPostMeta
  index: number
}

export function BlogCard({ post, index }: BlogCardProps) {
  const [isShareOpen, setIsShareOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      viewport={{ once: true }}
      className="group relative h-full"
    >
      <div className="@container h-full bg-card/75 backdrop-blur-md border border-border rounded-2xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300 flex flex-col shadow-sm hover:shadow-xl">
        <div
          className="relative h-48 overflow-hidden border-b border-border/60 bg-slate-100 dark:bg-slate-200/95"
          style={{ viewTransitionName: `blog-cover-${post.slug}` }}
        >
          <div className="h-full transition-transform duration-500 group-hover:scale-105">
            <LazyImage
              src={post.image}
              alt={post.title}
              width={600}
              height={320}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="absolute top-3 left-3 z-20">
            <span className="bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-cyan-500/30 text-xs font-mono font-semibold text-cyan-300">
              {post.tags[0] || "DevOps"}
            </span>
          </div>
        </div>

        <div className="p-6 flex-1 flex flex-col">
          <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground mb-3">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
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
              <Clock className="w-3.5 h-3.5" />
              <span>{post.readTime}</span>
            </div>
          </div>

          <h3 className="text-xl font-bold mb-2.5 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors leading-snug">
            <Link href={`/blog/${post.slug}`} className="focus:outline-none">
              <span className="absolute inset-0" aria-hidden="true" />
              {post.title}
            </Link>
          </h3>

          <p className="text-muted-foreground text-sm leading-relaxed mb-6 line-clamp-2 flex-1">
            {post.excerpt}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-border/60 relative z-20">
            <div className="flex flex-wrap gap-1.5">
              {post.tags.slice(1, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border/60"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`Share ${post.title}`}
                onClick={(e) => {
                  e.preventDefault()
                  setIsShareOpen(true)
                }}
                className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Share2 size={15} />
              </button>
              <div className="w-8 h-8 rounded-full bg-primary/10 group-hover:bg-primary flex items-center justify-center transition-colors">
                <ArrowUpRight size={15} className="text-primary group-hover:text-primary-foreground" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <SharePopup
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={post.title}
        url={typeof window !== "undefined" ? `${window.location.origin}/blog/${post.slug}` : ""}
        excerpt={post.excerpt}
      />
    </motion.div>
  )
}
