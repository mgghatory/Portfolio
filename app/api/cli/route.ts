import {
  CERTIFICATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio"

function buildPlainCliOutput(): string {
  const divider = "=".repeat(64)
  const skillsText = Object.entries(SKILL_CATEGORIES)
    .map(([cat, list]) => `  - ${cat}: ${list.map((s) => s.name).join(", ")}`)
    .join("\n")

  const projectsText = PROJECTS.map(
    (p, idx) =>
      `  [${String(idx + 1).padStart(2, "0")}] ${p.title} (${p.architectureTag})\n       ${p.tech.join(" · ")}\n       ${p.github}`,
  ).join("\n\n")

  const rolesText = EXPERIENCES.map(
    (e) => `  - ${e.position} @ ${e.company} (${e.period} · ${e.location})`,
  ).join("\n")

  const certsText = CERTIFICATIONS.map(
    (c) => `  [verified] ${c.name} — ${c.issuer} (${c.date})`,
  ).join("\n")

  return [
    divider,
    `  ${PROFILE.name} — ${PROFILE.role}`,
    `  Region: ${PROFILE.cloudRegion} (${PROFILE.location})`,
    `  Status: ${PROFILE.availability}`,
    divider,
    "",
    "LINKS",
    `  Web      : ${PROFILE.siteUrl}`,
    `  Email    : ${PROFILE.email}`,
    `  GitHub   : ${PROFILE.github}`,
    `  LinkedIn : ${PROFILE.linkedin}`,
    "",
    "CORE STACK",
    skillsText,
    "",
    "SHIPPED PROJECTS",
    projectsText,
    "",
    "EXPERIENCE",
    rolesText,
    "",
    "CERTIFICATIONS",
    certsText,
    "",
    "Tip: Open https://mgghatory.vercel.app/llms.txt for AI-readable context.",
    "",
  ].join("\n")
}

function buildAnsiCliOutput(): string {
  const BOLD = "\x1b[1m"
  const DIM = "\x1b[2m"
  const GREEN = "\x1b[32m"
  const CYAN = "\x1b[36m"
  const RESET = "\x1b[0m"
  const rule = `${DIM}${"─".repeat(64)}${RESET}`

  const skillsText = Object.entries(SKILL_CATEGORIES)
    .map(([cat, list]) => `  ${CYAN}${cat}:${RESET} ${list.map((s) => s.name).join(", ")}`)
    .join("\n")

  const projectsText = PROJECTS.map(
    (p, idx) =>
      `  ${GREEN}[${String(idx + 1).padStart(2, "0")}]${RESET} ${BOLD}${p.title}${RESET} ${DIM}(${p.architectureTag})${RESET}\n       ${p.tech.join(" · ")}\n       ${CYAN}${p.github}${RESET}`,
  ).join("\n\n")

  const rolesText = EXPERIENCES.map(
    (e) => `  ${GREEN}●${RESET} ${BOLD}${e.position}${RESET} @ ${e.company} ${DIM}(${e.period} · ${e.location})${RESET}`,
  ).join("\n")

  const certsText = CERTIFICATIONS.map(
    (c) => `  ${GREEN}✔${RESET} ${c.name} ${DIM}— ${c.issuer} (${c.date})${RESET}`,
  ).join("\n")

  return [
    "",
    rule,
    `  ${BOLD}${PROFILE.name}${RESET} ${DIM}— ${PROFILE.role}${RESET}`,
    `  ${CYAN}${PROFILE.cloudRegion}${RESET} (${PROFILE.location})  ${GREEN}● ${PROFILE.availability}${RESET}`,
    rule,
    "",
    `${BOLD}LINKS${RESET}`,
    `  Web      : ${CYAN}${PROFILE.siteUrl}${RESET}`,
    `  Email    : ${PROFILE.email}`,
    `  GitHub   : ${CYAN}${PROFILE.github}${RESET}`,
    `  LinkedIn : ${CYAN}${PROFILE.linkedin}${RESET}`,
    "",
    `${BOLD}CORE STACK${RESET}`,
    skillsText,
    "",
    `${BOLD}SHIPPED PROJECTS${RESET}`,
    projectsText,
    "",
    `${BOLD}EXPERIENCE${RESET}`,
    rolesText,
    "",
    `${BOLD}CERTIFICATIONS${RESET}`,
    certsText,
    "",
    `${DIM}Machine-readable spec: ${PROFILE.siteUrl}/llms.txt${RESET}`,
    "",
  ].join("\n")
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const plainParam = url.searchParams.get("plain")
  const ansiParam = url.searchParams.get("ansi")
  const ua = request.headers.get("user-agent")?.toLowerCase() ?? ""

  const isCliClient = ua.includes("curl") || ua.includes("wget") || ua.includes("httpie")
  const useAnsi = plainParam !== "1" && (ansiParam === "1" || isCliClient)

  return new Response(useAnsi ? buildAnsiCliOutput() : buildPlainCliOutput(), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
