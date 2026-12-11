import { ImageResponse } from "next/og"
import { PROFILE } from "@/data/portfolio"

export const alt = `${PROFILE.name} — ${PROFILE.role}`
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #060913 0%, #0f172a 55%, #082f49 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "9999px",
              background: "linear-gradient(135deg, #06b6d4, #2563eb)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            {PROFILE.initials}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              color: "#38bdf8",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            {`${PROFILE.cloudRegion} · ${PROFILE.location}`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "flex", fontSize: "66px", fontWeight: 900, lineHeight: 1.05 }}>
            {PROFILE.name}
          </div>
          <div style={{ display: "flex", fontSize: "34px", fontWeight: 700, color: "#22d3ee" }}>
            {PROFILE.role}
          </div>
          <div style={{ display: "flex", fontSize: "22px", color: "#94a3b8", maxWidth: "880px", lineHeight: 1.4 }}>
            Kubernetes · ArgoCD GitOps · Terraform · AWS · Docker · Prometheus &amp; Grafana
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", color: "#64748b" }}>
          <span>github.com/mujemi26</span>
          <span>All Systems Operational</span>
        </div>
      </div>
    ),
    { ...size },
  )
}
