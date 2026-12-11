import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { Resend } from "resend"
import { PROFILE } from "@/data/portfolio"

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Enter an email address in the format you@example.com.").max(160),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(4000),
  website: z.string().optional(), // Honeypot field
})

const rateLimitStore = new Map<string, number[]>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 5

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const timestamps = (rateLimitStore.get(ip) ?? []).filter((ts) => now - ts < WINDOW_MS)
  if (timestamps.length >= MAX_REQUESTS) {
    rateLimitStore.set(ip, timestamps)
    return true
  }
  timestamps.push(now)
  rateLimitStore.set(ip, timestamps)
  return false
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local"

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: "Too many deployment requests. Please wait a few minutes and try again." },
        { status: 429 },
      )
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 })
    }

    const parsed = contactSchema.safeParse(body)
    if (!parsed.success) {
      const flattened = z.flattenError(parsed.error)
      return NextResponse.json(
        {
          ok: false,
          error: "Validation failed. Check the highlighted fields.",
          fieldErrors: flattened.fieldErrors,
        },
        { status: 400 },
      )
    }

    const { name, email, subject, message, website } = parsed.data

    // Silently succeed for bots filling honeypot
    if (website && website.trim().length > 0) {
      return NextResponse.json({ ok: true, mode: "accepted" })
    }

    const apiKey = process.env.RESEND_API_KEY
    const toEmail = process.env.CONTACT_TO_EMAIL || PROFILE.email
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>"

    if (apiKey) {
      const resend = new Resend(apiKey)
      const { error } = await resend.emails.send({
        from: fromEmail,
        to: [toEmail],
        replyTo: email,
        subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] New message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      })

      if (error) {
        return NextResponse.json(
          { ok: false, error: "Email service rejected the request. Please try emailing directly." },
          { status: 502 },
        )
      }

      return NextResponse.json({
        ok: true,
        mode: "live",
        message: "Deployment alert delivered via Resend.",
      })
    }

    // Local dev fallback when RESEND_API_KEY is not configured
    console.info("[Contact API - Simulated Mode]", { name, email, subject, length: message.length })
    return NextResponse.json({
      ok: true,
      mode: "simulated",
      message: "Message validated and accepted (set RESEND_API_KEY for live email delivery).",
    })
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unexpected server error while dispatching message." },
      { status: 500 },
    )
  }
}
