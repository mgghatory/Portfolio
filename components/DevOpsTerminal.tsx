"use client"

import React, { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "motion/react"
import { useTheme } from "next-themes"
import { Terminal, X, Minus } from "lucide-react"
import { useIsMobile } from "@/hooks/use-mobile"
import { EXPERIENCES, PROFILE, PROJECTS, SKILL_CATEGORIES } from "@/data/portfolio"
import { scrollToTarget } from "@/components/SmoothScroll"
import { useUiSound } from "@/components/SoundProvider"

interface CommandEntry {
  command: string
  output: React.ReactNode
}

const KNOWN_COMMANDS = [
  "help",
  "ls",
  "whoami",
  "kubectl get pods",
  "cat skills",
  "cat experience",
  "cat projects",
  "cd about",
  "cd experience",
  "cd projects",
  "cd skills",
  "cd contact",
  "theme dark",
  "theme light",
  "chaos",
  "contact",
  "open github",
  "open linkedin",
  "open cv",
  "uptime",
  "cowsay ",
  "sound on",
  "sound off",
  "clear",
]

export function DevOpsTerminal() {
  const isMobile = useIsMobile()
  const { setTheme } = useTheme()
  const { playTick, playHealChime, playChaosAlert, setSoundEnabled } = useUiSound()
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [historyCursor, setHistoryCursor] = useState(-1)
  const [entries, setEntries] = useState<CommandEntry[]>([
    {
      command: "help",
      output: (
        <span className="text-slate-300">
          Welcome to MG DevOps Shell. Type <span className="text-cyan-400">help</span>,{" "}
          <span className="text-cyan-400">kubectl get pods</span>, or press <kbd className="px-1 py-0.5 rounded bg-white/10">Tab</kbd> to autocomplete.
        </span>
      ),
    },
  ])

  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isEditingField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable) &&
        target !== inputRef.current

      if (e.key === "`" && !isEditingField) {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      }
      if (e.key === "Escape") {
        setIsOpen(false)
      }
    }
    const handleOpenEvent = () => setIsOpen(true)
    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("devops:open-terminal", handleOpenEvent)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("devops:open-terminal", handleOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [entries, isOpen])

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 80)
    }
  }, [isOpen])

  const runCommand = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return
    const cmd = trimmed.toLowerCase()

    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 29)])
    setHistoryCursor(-1)

    if (cmd === "clear") {
      setEntries([])
      return
    }

    let output: React.ReactNode

    if (cmd === "help") {
      output = (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div><span className="text-amber-400">kubectl get pods</span> — Inspect skill cluster pods</div>
          <div><span className="text-amber-400">cat skills | experience | projects</span> — Print data</div>
          <div><span className="text-amber-400">cd &lt;section&gt;</span> — Scroll to section</div>
          <div><span className="text-amber-400">chaos</span> — Trigger K8s chaos engineering test</div>
          <div><span className="text-amber-400">theme dark | light</span> — Switch color theme</div>
          <div><span className="text-amber-400">sound on | off</span> — Toggle UI micro-sounds</div>
          <div><span className="text-amber-400">uptime / cowsay &lt;msg&gt;</span> — SRE Easter eggs</div>
          <div><span className="text-amber-400">open github | linkedin | cv</span> — External links</div>
          <div><span className="text-amber-400">contact</span> — Direct email &amp; region</div>
          <div><span className="text-amber-400">clear</span> — Clear terminal output</div>
        </div>
      )
    } else if (cmd === "ls") {
      output = (
        <div className="flex flex-wrap gap-4 text-cyan-400 text-xs">
          <span>about/</span>
          <span>experience/</span>
          <span>projects/</span>
          <span>skills/</span>
          <span>blog/</span>
          <span>contact/</span>
        </div>
      )
    } else if (cmd === "whoami") {
      output = (
        <div className="text-slate-200 text-xs space-y-0.5">
          <div><span className="text-cyan-400 font-semibold">{PROFILE.name}</span> — {PROFILE.role}</div>
          <div className="text-slate-400">Region: {PROFILE.cloudRegion} ({PROFILE.location})</div>
        </div>
      )
    } else if (cmd === "kubectl get pods" || cmd === "k get pods") {
      const pods = Object.values(SKILL_CATEGORIES).flat()
      output = (
        <div className="text-xs overflow-x-auto">
          <div className="text-slate-400 mb-1">NAMESPACE       NAME             READY   STATUS    PROFICIENCY</div>
          {pods.map((p) => (
            <div key={p.podId} className="whitespace-pre text-slate-200">
              {p.namespace.padEnd(15)} {p.podId.padEnd(16)} 1/1     <span className="text-emerald-400">Running</span>   {p.proficiency}% ({p.name})
            </div>
          ))}
        </div>
      )
    } else if (cmd === "cat skills") {
      output = (
        <div className="space-y-1 text-xs">
          {Object.entries(SKILL_CATEGORIES).map(([cat, list]) => (
            <div key={cat}>
              <span className="text-cyan-400 font-semibold">{cat}:</span>{" "}
              <span className="text-slate-300">{list.map((s) => s.name).join(", ")}</span>
            </div>
          ))}
        </div>
      )
    } else if (cmd === "cat experience") {
      output = (
        <div className="space-y-1 text-xs">
          {EXPERIENCES.map((exp) => (
            <div key={exp.company}>
              <span className="text-emerald-400">{exp.position}</span> @ {exp.company}{" "}
              <span className="text-slate-400">({exp.period})</span>
            </div>
          ))}
        </div>
      )
    } else if (cmd === "cat projects") {
      output = (
        <div className="space-y-1 text-xs">
          {PROJECTS.map((proj) => (
            <div key={proj.slug}>
              <span className="text-cyan-400">{proj.title}</span> [{proj.tech.join(", ")}]
            </div>
          ))}
        </div>
      )
    } else if (cmd.startsWith("cd ")) {
      const target = cmd.replace("cd ", "").replace(/^#/, "").trim()
      if (["about", "experience", "projects", "skills", "contact"].includes(target)) {
        scrollToTarget(`#${target}`)
        output = <span className="text-emerald-400 text-xs">Navigating to #{target}...</span>
      } else {
        output = <span className="text-red-400 text-xs">Section not found: {target}</span>
      }
    } else if (cmd === "theme dark" || cmd === "theme light") {
      const next = cmd.endsWith("dark") ? "dark" : "light"
      setTheme(next)
      output = <span className="text-emerald-400 text-xs">Theme switched to {next}.</span>
    } else if (cmd === "chaos") {
      window.dispatchEvent(new CustomEvent("devops:trigger-chaos"))
      scrollToTarget("#skills")
      output = <span className="text-amber-400 text-xs">⚠ Chaos injection dispatched to Kubernetes skill cluster!</span>
    } else if (cmd === "contact") {
      output = (
        <div className="text-emerald-400 text-xs space-y-0.5">
          <div>Email: {PROFILE.email}</div>
          <div>GitHub: {PROFILE.github}</div>
          <div>LinkedIn: {PROFILE.linkedin}</div>
        </div>
      )
    } else if (cmd === "open github") {
      window.open(PROFILE.github, "_blank", "noopener,noreferrer")
      output = <span className="text-cyan-400 text-xs">Opening GitHub...</span>
    } else if (cmd === "open linkedin") {
      window.open(PROFILE.linkedin, "_blank", "noopener,noreferrer")
      output = <span className="text-cyan-400 text-xs">Opening LinkedIn...</span>
    } else if (cmd === "open cv") {
      window.open(PROFILE.cvUrl, "_blank", "noopener,noreferrer")
      output = <span className="text-cyan-400 text-xs">Opening CV...</span>
    } else if (cmd === "uptime") {
      playHealChime()
      output = (
        <span className="text-emerald-400 text-xs">
          up 99.99% — 0 critical incidents, 3 clouds, 14 pods Ready in {PROFILE.cloudRegion}
        </span>
      )
    } else if (cmd === "sound on" || cmd === "sound off") {
      const enabled = cmd.endsWith("on")
      setSoundEnabled(enabled)
      output = (
        <span className="text-cyan-400 text-xs">
          UI micro-sounds {enabled ? "enabled" : "muted"}.
        </span>
      )
    } else if (cmd.startsWith("cowsay")) {
      const msg = trimmed.slice(6).trim() || "GitOps all the things!"
      const border = "-".repeat(msg.length + 2)
      output = (
        <pre className="text-cyan-300 text-xs leading-tight">
{` ${border}
< ${msg} >
 ${border}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`}
        </pre>
      )
    } else if (cmd.includes("rm -rf /")) {
      playChaosAlert()
      output = (
        <span className="text-red-400 text-xs">
          Nice try! Production guardrails &amp; ArgoCD selfHeal prevented cluster deletion.
        </span>
      )
    } else if (cmd.startsWith("sudo")) {
      output = <span className="text-red-400 text-xs">Permission denied: visitor is not in sudoers file.</span>
    } else {
      output = (
        <span className="text-red-400 text-xs">
          Command not found: {trimmed}. Type <span className="text-cyan-400">help</span> for options.
        </span>
      )
    }

    playTick()
    setEntries((prev) => [...prev, { command: trimmed, output }])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    runCommand(input)
    setInput("")
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault()
      if (cmdHistory.length === 0) return
      const nextIdx = Math.min(cmdHistory.length - 1, historyCursor + 1)
      setHistoryCursor(nextIdx)
      setInput(cmdHistory[nextIdx])
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      if (historyCursor <= 0) {
        setHistoryCursor(-1)
        setInput("")
      } else {
        const nextIdx = historyCursor - 1
        setHistoryCursor(nextIdx)
        setInput(cmdHistory[nextIdx])
      }
    } else if (e.key === "Tab") {
      e.preventDefault()
      const lower = input.trim().toLowerCase()
      if (!lower) return
      const match = KNOWN_COMMANDS.find((c) => c.startsWith(lower))
      if (match) setInput(match)
    }
  }

  return (
    <>
      {!isOpen && (
        <motion.button
          aria-label="Open DevOps interactive terminal (backtick key)"
          title="DevOps Shell (` key)"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 sm:bottom-6 sm:left-6 z-[85] flex items-center gap-2 px-3 sm:px-3.5 py-2.5 sm:py-3 bg-[#0f1624]/95 text-indigo-400 rounded-full border border-indigo-500/35 shadow-xl backdrop-blur-xl hover:scale-105 transition-transform hover:border-indigo-400"
          onClick={() => setIsOpen(true)}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <Terminal size={18} />
          <span className="hidden sm:inline font-mono text-xs font-semibold">Shell</span>
        </motion.button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Interactive DevOps Terminal"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className={`dark-surface fixed inset-x-0 bottom-0 z-[100] bg-[#090d16]/95 text-[#e2e8f0] font-mono text-sm border-t border-indigo-500/30 shadow-2xl backdrop-blur-2xl ${
              isMobile ? "h-[100dvh] top-0 border-t-0" : "h-[380px]"
            }`}
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#0f1624] border-b border-white/10 select-none">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-indigo-400" />
                <span className="text-[#cbd5e1] font-semibold text-xs">
                  devops-shell — bash (` key)
                </span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <button
                  type="button"
                  aria-label="Minimize terminal"
                  onClick={() => setIsOpen(false)}
                  className="hover:text-white"
                >
                  <Minus size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Close terminal"
                  onClick={() => setIsOpen(false)}
                  className="hover:text-red-400"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="p-4 h-[calc(100%-42px)] overflow-y-auto overscroll-contain space-y-2.5"
              onClick={() => inputRef.current?.focus()}
            >
              {entries.map((item, idx) => (
                <div key={idx}>
                  <div className="flex items-center gap-2 text-[#e2e8f0] text-xs">
                    <span className="text-indigo-400 font-bold">visitor@mg-cluster:~$</span>
                    <span>{item.command}</span>
                  </div>
                  <div className="ml-4 mt-1 leading-relaxed">{item.output}</div>
                </div>
              ))}

              <div className="flex items-center gap-2 pt-1 text-xs">
                <span className="text-indigo-400 font-bold shrink-0">visitor@mg-cluster:~$</span>
                <form onSubmit={handleSubmit} className="flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                    aria-label="Terminal command input"
                    placeholder="type a command..."
                    className="w-full bg-transparent border-none outline-none text-[#f1f5f9] focus:ring-0 caret-indigo-400 placeholder:text-[#64748b]"
                    autoComplete="off"
                    spellCheck={false}
                  />
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
