import { NextResponse } from "next/server"
import { PROFILE } from "@/data/portfolio"

const REQUIRED_ENV = [
  "APPLE_PASS_CERT",
  "APPLE_PASS_KEY",
  "APPLE_PASS_TEAM_ID",
  "APPLE_PASS_TYPE_ID",
] as const

export async function GET() {
  const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key])

  if (missingEnv.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        provider: "apple-wallet",
        configured: false,
        subject: PROFILE.name,
        error: "Apple Wallet (.pkpass) signing credentials are not configured.",
        missingEnv,
        fallback: "Download the vCard (.vcf) or 3x PNG pass to save this contact immediately.",
      },
      { status: 501 },
    )
  }

  return NextResponse.json(
    {
      ok: false,
      provider: "apple-wallet",
      configured: true,
      error: "Connect a PKCS#7 signer worker to stream binary .pkpass bundles.",
    },
    { status: 501 },
  )
}
