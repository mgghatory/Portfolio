"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { Calendar, Clock, ArrowUpRight, Share2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      viewport={{ once: true }}
      className="group relative h-full"
    >
      <Card className="@container h-full bg-card/90 backdrop-blur-md border-border overflow-hidden hover:border-primary/50 transition-all duration-300 flex flex-col gap-0 py-0">
        <div
          className="relative h-48 overflow-hidden border-b border-border bg-slate-100 dark:bg-slate-200/95"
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
            <Badge
              variant="secondary"
              className="bg-background/85 backdrop-blur-md border border-border text-xs font-mono font-semibold"
            >
              {post.tags[0] || "DevOps"}
            </Badge>
          </div>
        </div>

        <CardHeader className="pt-5 pb-2.5">
          <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground mb-1.5">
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

          <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors leading-snug">
            <Link href={`/blog/${post.slug}`} className="focus:outline-none">
              <span className="absolute inset-0" aria-hidden="true" />
              {post.title}
            </Link>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 pb-4">
          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">
            {post.excerpt}
          </p>
        </CardContent>

        <Separator />

        <CardFooter className="p-4 flex items-center justify-between bg-muted/20 relative z-20">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(1, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="text-[11px] font-mono">
                #{tag}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label={`Share ${post.title}`}
                  onClick={(e) => {
                    e.preventDefault()
                    setIsShareOpen(true)
                  }}
                >
                  <Share2 className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Share article</TooltipContent>
            </Tooltip>

            <div className="w-8 h-8 rounded-md bg-primary/10 group-hover:bg-primary flex items-center justify-center transition-colors">
              <ArrowUpRight size={15} className="text-primary group-hover:text-primary-foreground" />
            </div>
          </div>
        </CardFooter>
      </Card>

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
