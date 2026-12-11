"use client"

import React, { useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Rocket, Check, Terminal, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { PROFILE } from "@/data/portfolio"
import { PushableButton } from "@/components/ui/pushable-button"
import { useUiSound } from "@/components/SoundProvider"

type DeployState = "idle" | "deploying" | "deployed" | "error"

export function DeploymentForm() {
  const { playClick, playHealChime, playChaosAlert } = useUiSound()
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<DeployState>("idle")
  const [logs, setLogs] = useState<string[]>([])
  const [announcement, setAnnouncement] = useState("")
  const [touchedInvalid, setTouchedInvalid] = useState<Record<string, boolean>>({})

  const syncFieldAria = (el: HTMLInputElement | HTMLTextAreaElement, announce = false) => {
    const isInvalid = el.matches(":user-invalid")
    el.setAttribute("aria-invalid", isInvalid ? "true" : "false")
    setTouchedInvalid((prev) => ({ ...prev, [el.name]: isInvalid }))

    const errorId = el.dataset.error
    if (errorId) {
      const baseIds = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId)
      if (isInvalid) baseIds.push(errorId)
      if (baseIds.length > 0) {
        el.setAttribute("aria-describedby", baseIds.join(" "))
      } else {
        el.removeAttribute("aria-describedby")
      }
      if (isInvalid && announce) {
        const errorNode = document.getElementById(errorId)
        if (errorNode?.textContent) {
          setAnnouncement(errorNode.textContent)
        }
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget

    // Trigger native constraint validation check & sync ARIA on invalid fields
    if (!form.checkValidity()) {
      const controls = Array.from(form.elements).filter(
        (el): el is HTMLInputElement | HTMLTextAreaElement =>
          el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement,
      )
      for (const control of controls) {
        if (!control.validity.valid) {
          control.setAttribute("aria-invalid", "true")
          control.classList.add("user-invalid-fallback")
          setTouchedInvalid((prev) => ({ ...prev, [control.name]: true }))
        }
      }
      const firstInvalid = controls.find((c) => !c.validity.valid)
      firstInvalid?.focus()
      return
    }

    const formData = new FormData(form)
    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      message: String(formData.get("message") || ""),
      website: String(formData.get("website") || ""),
    }

    setStatus("deploying")
    setLogs([
      "> Initializing deployment container...",
      "> Validating environment payload...",
      "> Dispatching via /api/contact...",
    ])

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Deployment rejected by API.")
      }

      setLogs((prev) => [
        ...prev,
        `> Status 200 OK (${data.mode === "live" ? "Resend SMTP" : "Verified Sandbox"})`,
        "✓ Message deployed successfully.",
      ])
      setStatus("deployed")
      playHealChime()
      toast.success("Message deployed!", {
        description: `Thanks ${payload.name}, Muhammad will reply to ${payload.email} soon.`,
      })
      form.reset()
      setTouchedInvalid({})

      window.setTimeout(() => {
        setStatus("idle")
      }, 3500)
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to dispatch message."
      setLogs((prev) => [...prev, `✗ Error: ${errMsg}`])
      setStatus("error")
      playChaosAlert()
      toast.error("Deployment failed", { description: errMsg })
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-card border border-border rounded-2xl overflow-hidden shadow-xl h-full flex flex-col text-card-foreground">
      <div className="bg-muted/40 px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="font-mono text-sm font-semibold text-foreground">New Deployment (Contact)</h3>
        </div>
        <div className="text-xs text-muted-foreground font-mono">{PROFILE.cloudRegion}</div>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div aria-live="polite" className="visually-hidden">
          {announcement}
        </div>

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5 flex-1 flex flex-col">
          {/* Honeypot field hidden from users */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="visually-hidden"
            aria-hidden="true"
          />

          {/* Name */}
          <div>
            <label htmlFor="contact-name" className="block text-xs font-mono text-foreground/90 mb-1 uppercase tracking-wider">
              Project Owner (Your Name)
            </label>
            <span id="name-hint" className="block text-[11px] font-mono text-muted-foreground mb-1.5">
              Minimum 2 characters
            </span>
            <div className="flex items-center bg-muted/40 border border-input rounded-lg px-3 focus-within:border-primary transition-colors">
              <span className="text-muted-foreground font-mono text-xs select-none mr-1">portfolio/</span>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                aria-invalid="false"
                aria-describedby="name-hint"
                data-error="name-error"
                disabled={status === "deploying"}
                onBlur={(e) => syncFieldAria(e.currentTarget, true)}
                onChange={(e) => {
                  e.currentTarget.classList.remove("user-invalid-fallback")
                  syncFieldAria(e.currentTarget)
                }}
                className="flex-1 min-w-0 bg-transparent border-none focus:outline-none text-foreground font-mono text-sm py-2.5 placeholder:text-muted-foreground/60"
                placeholder="Jane Doe"
              />
            </div>
            <div
              id="name-error"
              className={`field-error-msg items-center gap-1.5 text-xs text-destructive mt-1.5 font-mono ${
                touchedInvalid.name ? "!flex" : ""
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: Please enter your name (at least 2 characters).</span>
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="contact-email" className="block text-xs font-mono text-foreground/90 mb-1 uppercase tracking-wider">
              Return Webhook (Email)
            </label>
            <span id="email-hint" className="block text-[11px] font-mono text-muted-foreground mb-1.5">
              Format: you@example.com
            </span>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              aria-invalid="false"
              aria-describedby="email-hint"
              data-error="email-error"
              disabled={status === "deploying"}
              onBlur={(e) => syncFieldAria(e.currentTarget, true)}
              onChange={(e) => {
                e.currentTarget.classList.remove("user-invalid-fallback")
                syncFieldAria(e.currentTarget)
              }}
              className="w-full bg-muted/40 border border-input rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary text-foreground font-mono text-sm placeholder:text-muted-foreground/60 transition-colors"
              placeholder="jane@company.com"
            />
            <div
              id="email-error"
              className={`field-error-msg items-center gap-1.5 text-xs text-destructive mt-1.5 font-mono ${
                touchedInvalid.email ? "!flex" : ""
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: Enter an email address in the format you@example.com.</span>
            </div>
          </div>

          {/* Message */}
          <div className="flex-1 flex flex-col">
            <label htmlFor="contact-message" className="block text-xs font-mono text-foreground/90 mb-1 uppercase tracking-wider">
              Environment Variables (Message)
            </label>
            <span id="message-hint" className="block text-[11px] font-mono text-muted-foreground mb-1.5">
              Minimum 10 characters
            </span>
            <textarea
              id="contact-message"
              name="message"
              required
              minLength={10}
              aria-invalid="false"
              aria-describedby="message-hint"
              data-error="message-error"
              disabled={status === "deploying"}
              onBlur={(e) => syncFieldAria(e.currentTarget, true)}
              onChange={(e) => {
                e.currentTarget.classList.remove("user-invalid-fallback")
                syncFieldAria(e.currentTarget)
              }}
              className="w-full flex-1 min-h-[120px] bg-muted/40 border border-input rounded-lg p-3 focus:outline-none focus:border-primary text-foreground font-mono text-sm resize-y placeholder:text-muted-foreground/60 transition-colors"
              placeholder={'MESSAGE="Hi Muhammad, let\'s discuss Kubernetes & cloud automation..."'}
            />
            <div
              id="message-error"
              className={`field-error-msg items-center gap-1.5 text-xs text-destructive mt-1.5 font-mono ${
                touchedInvalid.message ? "!flex" : ""
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: Please enter a message of at least 10 characters.</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {logs.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-muted/70 border border-border rounded-lg p-3.5 font-mono text-xs space-y-1 overflow-hidden"
              >
                {logs.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith("✓")
                        ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                        : line.startsWith("✗")
                          ? "text-destructive"
                          : "text-primary"
                    }
                  >
                    {line}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-end pt-3 border-t border-border">
            <PushableButton
              type="submit"
              variant={status === "deployed" ? "emerald" : "primary"}
              disabled={status === "deploying" || status === "deployed"}
              onClick={() => {
                if (status === "idle" || status === "error") playClick()
              }}
            >
              {status === "deploying" ? (
                <>
                  <Terminal size={16} className="animate-spin" />
                  Deploying...
                </>
              ) : status === "deployed" ? (
                <>
                  <Check size={16} />
                  Deployment Complete
                </>
              ) : (
                <>
                  <Rocket size={16} />
                  Deploy to Production
                </>
              )}
            </PushableButton>
          </div>
        </form>
      </div>
    </div>
  )
}
