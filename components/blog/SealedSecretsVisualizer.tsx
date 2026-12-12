"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { Lock, Unlock, ShieldCheck, AlertTriangle, ArrowRight } from "lucide-react"
import { useUiSound } from "@/components/SoundProvider"
import { PushableButton } from "@/components/ui/pushable-button"

function toBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input || " ")
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
  let out = ""
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0
    out += chars[b0 >> 2]
    out += chars[((b0 & 3) << 4) | (b1 >> 4)]
    out += i + 1 < bytes.length ? chars[((b1 & 15) << 2) | (b2 >> 6)] : "="
    out += i + 2 < bytes.length ? chars[b2 & 63] : "="
  }
  return out
}

function pseudoSeal(input: string): string {
  const bytes = Array.from(input || "super-secret")
    .map((ch, idx) => ((ch.charCodeAt(0) * 37 + idx * 17) % 256).toString(16).padStart(2, "0"))
    .join("")
  return `AgA9fQ7k${bytes}xP9mL2vR8q==`
}

export function SealedSecretsVisualizer() {
  const { playClick, playHealChime } = useUiSound()
  const [secretKey, setSecretKey] = useState("DB_PASSWORD")
  const [secretValue, setSecretValue] = useState("prod-pass-2026")
  const [stage, setStage] = useState<"plain" | "sealed" | "decrypted">("plain")

  const base64Val = toBase64Utf8(secretValue)
  const sealedCipher = pseudoSeal(secretValue)

  const handleSeal = () => {
    playClick()
    setStage("sealed")
  }

  const handleDecrypt = () => {
    playHealChime()
    setStage("decrypted")
  }

  return (
    <div className="not-prose my-8 rounded-2xl border liquid-glass overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 bg-background/40 border-b border-border/70">
        <div className="flex items-center gap-2.5">
          <Lock className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            Interactive Sealed Secrets Playground
          </span>
        </div>
        <span className="text-[11px] font-mono text-muted-foreground">RSA-OAEP + AES-256-GCM</span>
      </div>

      <div className="p-5 space-y-5">
        {/* Editable Inputs */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono uppercase text-muted-foreground mb-1">
              Secret Key
            </label>
            <input
              type="text"
              value={secretKey}
              onChange={(e) => {
                setSecretKey(e.target.value.toUpperCase().replace(/\s+/g, "_"))
                setStage("plain")
              }}
              className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 font-mono text-xs focus:border-ring focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-muted-foreground mb-1">
              Secret Value (Plaintext)
            </label>
            <input
              type="text"
              value={secretValue}
              onChange={(e) => {
                setSecretValue(e.target.value)
                setStage("plain")
              }}
              className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 font-mono text-xs focus:border-ring focus:outline-none"
            />
          </div>
        </div>

        {/* 3-Step Pipeline Cards */}
        <div className="grid lg:grid-cols-3 gap-4">
          {/* 1. Plain K8s Secret */}
          <div className="min-w-0 rounded-xl border border-red-500/30 bg-red-500/5 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-red-500">1. Standard Secret</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-red-500">
                <AlertTriangle className="h-3 w-3" /> Unsafe for Git
              </span>
            </div>
            <pre className="text-[11px] font-mono bg-slate-950 text-slate-200 rounded-lg p-3 overflow-x-auto">
{`kind: Secret
data:
  ${secretKey || "KEY"}: ${base64Val.slice(0, 20)}`}
            </pre>
            <p className="text-[11px] text-muted-foreground">
              Anyone can run <code>base64 -d</code> on this YAML.
            </p>
          </div>

          {/* 2. SealedSecret (Public Key) */}
          <motion.div
            animate={{ scale: stage === "sealed" ? 1.02 : 1 }}
            className={`min-w-0 rounded-xl border p-4 space-y-2 transition-colors ${
              stage !== "plain"
                ? "border-emerald-500/40 bg-emerald-500/5"
                : "border-border bg-background/50 opacity-70"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-emerald-500">2. SealedSecret</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500">
                <ShieldCheck className="h-3 w-3" /> Safe for Git
              </span>
            </div>
            <pre className="text-[11px] font-mono bg-slate-950 text-emerald-300 rounded-lg p-3 overflow-x-auto">
{`kind: SealedSecret
spec:
  encryptedData:
    ${secretKey || "KEY"}: ${stage === "plain" ? "<click kubeseal>" : sealedCipher.slice(0, 18) + "..."}`}
            </pre>
            <p className="text-[11px] text-muted-foreground">
              Encrypted with controller <strong>Public Key</strong>.
            </p>
          </motion.div>

          {/* 3. Cluster Controller Decryption */}
          <motion.div
            animate={{ scale: stage === "decrypted" ? 1.02 : 1 }}
            className={`min-w-0 rounded-xl border p-4 space-y-2 transition-colors ${
              stage === "decrypted"
                ? "border-emerald-600/45 bg-accent/60"
                : "border-border bg-background/50 opacity-70"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-emerald-700 dark:text-emerald-400">3. In-Cluster Pod</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 dark:text-emerald-400">
                <Unlock className="h-3 w-3" /> Private Key
              </span>
            </div>
            <pre className="text-[11px] font-mono bg-[#141413] text-emerald-300 rounded-lg p-3 overflow-x-auto">
{stage === "decrypted"
  ? `ENV[${secretKey || "KEY"}] =\n  "${secretValue}"`
  : "# Waiting for controller\n# to unseal inside K8s..."}
            </pre>
            <p className="text-[11px] text-muted-foreground">
              Only the cluster&apos;s <strong>Private Key</strong> can decrypt.
            </p>
          </motion.div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <PushableButton variant="primary" onClick={handleSeal}>
            <Lock className="h-3.5 w-3.5" />
            <span className="font-mono text-xs">1. Run kubeseal</span>
          </PushableButton>

          <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />

          <PushableButton
            variant="emerald"
            disabled={stage === "plain"}
            onClick={handleDecrypt}
          >
            <Unlock className="h-3.5 w-3.5" />
            <span className="font-mono text-xs">2. Unseal in Cluster</span>
          </PushableButton>
        </div>
      </div>
    </div>
  )
}
