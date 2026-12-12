"use client"

import { useState } from "react"
import Link from "next/link"
import { Check, Copy } from "lucide-react"
import { useUiSound } from "@/components/SoundProvider"
import { PROFILE } from "@/data/portfolio"

const CURL_COMMAND = `curl ${PROFILE.siteUrl.replace(/\/$/, "")}/api/cli`

export function StatusFooter() {
  const { playGlassTap } = useUiSound()
  const [copiedCurl, setCopiedCurl] = useState(false)

  const triggerReplay = () => {
    playGlassTap()
    window.dispatchEvent(new CustomEvent("devops:replay-intro"))
  }

  const handleCopyCurl = async () => {
    playGlassTap()
    try {
      await navigator.clipboard.writeText(CURL_COMMAND)
      setCopiedCurl(true)
      window.setTimeout(() => setCopiedCurl(false), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <footer className="w-full border-t border-border bg-background/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:pl-32 sm:pr-24 lg:pl-36 lg:pr-24 py-6 pb-20 sm:pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13px]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-muted-foreground">
          <span>
            &copy; {new Date().getFullYear()} {PROFILE.name}
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-700 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            {PROFILE.cloudRegion}
          </span>
          <span>·</span>
          <Link href="/blog" className="hover:text-foreground transition-colors">
            Blog
          </Link>
          <span>·</span>
          <Link href="/card" className="hover:text-foreground transition-colors">
            Card
          </Link>
          <span>·</span>
          <a href="/llms.txt" className="hover:text-foreground transition-colors">
            llms.txt
          </a>
          <span>·</span>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            GitHub
          </a>
          <span>·</span>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            LinkedIn
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyCurl}
            aria-label="Copy curl CLI endpoint command"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/70 hover:bg-muted px-3 py-1 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            {copiedCurl ? (
              <>
                <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Copied curl!</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>$ curl /api/cli</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={triggerReplay}
            className="font-mono text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <span className="text-[var(--color-faint)] mr-1.5">$</span>
            <span>npx start @muhammadgamal</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
