import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkRehype from "remark-rehype"
import rehypePrettyCode from "rehype-pretty-code"
import rehypeStringify from "rehype-stringify"
import { PROFILE } from "@/data/portfolio"

export interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

export interface BlogPostMeta {
  id: string
  slug: string
  title: string
  excerpt: string
  author: string
  publishedAt: string
  readTime: string
  tags: string[]
  image: string
}

export interface BlogPost extends BlogPostMeta {
  contentHtml: string
  toc: TocItem[]
}

const CONTENT_DIR = path.join(process.cwd(), "content")

function calculateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

interface HastNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

function getNodeText(node: HastNode): string {
  if (node.type === "text") return node.value ?? ""
  if (!node.children) return ""
  return node.children.map(getNodeText).join("")
}

function walkHast(node: HastNode, visitor: (node: HastNode, parent: HastNode | null, index: number) => void, parent: HastNode | null = null, index = 0) {
  visitor(node, parent, index)
  if (node.children) {
    for (let i = 0; i < node.children.length; i++) {
      walkHast(node.children[i], visitor, node, i)
    }
  }
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
}

function rehypeSlugAndToc(tocOut: TocItem[]) {
  const seen = new Map<string, number>()

  return () => (tree: HastNode) => {
    walkHast(tree, (node) => {
      if (node.type !== "element" || (node.tagName !== "h2" && node.tagName !== "h3")) {
        return
      }
      const text = getNodeText(node).trim()
      if (!text) return

      const base = slugifyHeading(text) || "section"
      const count = seen.get(base) ?? 0
      seen.set(base, count + 1)
      const id = count === 0 ? base : `${base}-${count}`

      node.properties = { ...(node.properties ?? {}), id }
      tocOut.push({
        id,
        text,
        level: node.tagName === "h2" ? 2 : 3,
      })
    })
  }
}

const CALLOUT_LABELS: Record<string, string> = {
  TIP: "Pro Tip",
  WARNING: "Warning",
  NOTE: "Engineering Note",
  IMPORTANT: "Security Alert",
}

function rehypeDevOpsCallouts() {
  return () => (tree: HastNode) => {
    walkHast(tree, (node) => {
      if (node.type !== "element" || node.tagName !== "blockquote" || !node.children) {
        return
      }

      const firstPara = node.children.find(
        (child) => child.type === "element" && child.tagName === "p",
      )
      if (!firstPara || !firstPara.children) return

      const firstTextNode = firstPara.children.find((c) => c.type === "text")
      if (!firstTextNode?.value) return

      const match = firstTextNode.value.match(/^\[!(TIP|WARNING|NOTE|IMPORTANT)\]\s*\n?([\s\S]*)$/i)
      if (!match) return

      const kind = match[1].toUpperCase()
      const remainder = match[2]

      if (remainder.trim().length > 0) {
        firstTextNode.value = remainder
      } else {
        firstPara.children = firstPara.children.filter((c) => c !== firstTextNode)
      }

      node.tagName = "aside"
      node.properties = {
        ...(node.properties ?? {}),
        className: ["devops-callout", `callout-${kind.toLowerCase()}`],
        "data-callout-title": CALLOUT_LABELS[kind] ?? kind,
      }
    })
  }
}

function rehypeInteractiveSlots() {
  return () => (tree: HastNode) => {
    walkHast(tree, (node) => {
      if (node.type !== "element" || node.tagName !== "p" || !node.children) return
      const text = getNodeText(node).trim()
      const match = text.match(/^\[interactive:([a-z0-9-]+)\]$/)
      if (!match) return

      node.tagName = "div"
      node.properties = { "data-interactive": match[1] }
      node.children = []
    })
  }
}

export function getAllPosts(): BlogPostMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) return []

  const files = fs.readdirSync(CONTENT_DIR).filter((file) => file.endsWith(".md"))

  const posts = files.map((filename) => {
    const filePath = path.join(CONTENT_DIR, filename)
    const raw = fs.readFileSync(filePath, "utf-8")
    const { data, content } = matter(raw)
    const defaultSlug = filename.replace(/\.md$/, "")
    const slug = typeof data.slug === "string" && data.slug ? data.slug : defaultSlug

    return {
      id: slug,
      slug,
      title: typeof data.title === "string" ? data.title : defaultSlug,
      excerpt:
        typeof data.excerpt === "string"
          ? data.excerpt
          : content.slice(0, 140).replace(/[#*`>\n]/g, " ").trim() + "...",
      author: typeof data.author === "string" ? data.author : PROFILE.name,
      publishedAt:
        typeof data.publishedAt === "string" ? data.publishedAt : "2026-01-01",
      readTime: calculateReadTime(content),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : ["DevOps"],
      image: typeof data.image === "string" ? data.image : "/images/design-diagram.png",
    }
  })

  return posts.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  )
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!fs.existsSync(CONTENT_DIR)) return null

  const files = fs.readdirSync(CONTENT_DIR).filter((file) => file.endsWith(".md"))

  for (const filename of files) {
    const filePath = path.join(CONTENT_DIR, filename)
    const raw = fs.readFileSync(filePath, "utf-8")
    const { data, content } = matter(raw)
    const defaultSlug = filename.replace(/\.md$/, "")
    const resolvedSlug = typeof data.slug === "string" && data.slug ? data.slug : defaultSlug

    if (resolvedSlug !== slug) continue

    const toc: TocItem[] = []

    const processed = await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeSlugAndToc(toc))
      .use(rehypeDevOpsCallouts())
      .use(rehypeInteractiveSlots())
      .use(rehypePrettyCode, {
        theme: {
          dark: "github-dark-default",
          light: "github-light-default",
        },
        keepBackground: false,
      })
      .use(rehypeStringify)
      .process(content)

    return {
      id: resolvedSlug,
      slug: resolvedSlug,
      title: typeof data.title === "string" ? data.title : defaultSlug,
      excerpt: typeof data.excerpt === "string" ? data.excerpt : "",
      author: typeof data.author === "string" ? data.author : PROFILE.name,
      publishedAt:
        typeof data.publishedAt === "string" ? data.publishedAt : "2026-01-01",
      readTime: calculateReadTime(content),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : ["DevOps"],
      image: typeof data.image === "string" ? data.image : "/images/design-diagram.png",
      contentHtml: String(processed),
      toc,
    }
  }

  return null
}
