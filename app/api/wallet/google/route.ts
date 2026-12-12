import { NextResponse } from "next/server"
import { PROFILE } from "@/data/portfolio"

const REQUIRED_ENV = ["GOOGLE_WALLET_ISSUER_ID", "GOOGLE_WALLET_SA_KEY"] as const

export async function GET() {
  const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key])

  if (missingEnv.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        provider: "google-wallet",
        configured: false,
        subject: PROFILE.name,
        error: "Google Wallet pass issuer credentials are not configured.",
        missingEnv,
        fallback: "Download the vCard (.vcf) or 3x PNG pass to save this contact immediately.",
      },
      { status: 501 },
    )
  }

  return NextResponse.json(
    {
      ok: false,
      provider: "google-wallet",
      configured: true,
      error: "Sign the GenericObject JWT with your Google Cloud service account key to return a saveUrl.",
    },
    { status: 501 },
  )
}
