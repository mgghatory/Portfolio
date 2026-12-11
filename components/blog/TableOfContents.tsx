"use client"

import { useEffect, useState } from "react"
import { List } from "lucide-react"
import type { TocItem } from "@/lib/blog"
import { scrollToTarget } from "@/components/SmoothScroll"

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "")

  useEffect(() => {
    if (items.length === 0) return

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        }
      },
      { rootMargin: "-15% 0px -70% 0px" },
    )

    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [items])

  if (items.length === 0) return null

  return (
    <aside className="hidden xl:block sticky top-24 self-start">
      <div className="rounded-2xl border border-border/70 bg-card/70 backdrop-blur-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground mb-4">
          <List className="h-3.5 w-3.5 text-cyan-500" />
          <span>Table of Contents</span>
        </div>

        <nav aria-label="Article table of contents" className="space-y-1.5 border-l border-border/80">
          {items.map((item) => {
            const isActive = activeId === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  setActiveId(item.id)
                  scrollToTarget(`#${item.id}`)
                }}
                className={`block text-[13px] leading-snug py-1 transition-all border-l-2 -ml-[1px] ${
                  item.level === 3 ? "pl-5 text-xs" : "pl-3"
                } ${
                  isActive
                    ? "border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                }`}
              >
                {item.text}
              </a>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
