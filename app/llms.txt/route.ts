import {
  CERTIFICATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio"
import { getAllPosts } from "@/lib/blog"

export async function GET() {
  const posts = getAllPosts()

  const lines: string[] = [
    `# ${PROFILE.name} — ${PROFILE.role}`,
    "",
    `> ${PROFILE.tagline}`,
    "",
    `- Region: ${PROFILE.cloudRegion} (${PROFILE.location})`,
    `- Availability: ${PROFILE.availability}`,
    `- Email: ${PROFILE.email}`,
    `- Website: ${PROFILE.siteUrl}`,
    `- CLI Card: ${PROFILE.siteUrl}/api/cli`,
    `- GitHub: ${PROFILE.github}`,
    `- LinkedIn: ${PROFILE.linkedin}`,
    "",
    "## Core Production Tooling",
    ...Object.entries(SKILL_CATEGORIES).map(
      ([category, items]) => `- **${category}**: ${items.map((item) => item.name).join(", ")}`,
    ),
    "",
    "## Shipped Infrastructure & Systems",
    ...PROJECTS.map(
      (project) =>
        `- **${project.title}** (${project.architectureTag}): ${project.description} [${project.tech.join(", ")}] — ${project.github}`,
    ),
    "",
    "## Engineering Experience",
    ...EXPERIENCES.map(
      (exp) => `- **${exp.position}** at ${exp.company} (${exp.period}, ${exp.location}): ${exp.description.join(" ")}`,
    ),
    "",
    "## Verified Certifications",
    ...CERTIFICATIONS.map((cert) => `- ${cert.name} (${cert.issuer}, ${cert.date}) — ${cert.url}`),
    "",
    "## Technical Articles",
    ...posts.map(
      (post) =>
        `- [${post.title}](${PROFILE.siteUrl}/blog/${post.slug}) (${post.publishedAt}, ${post.readTime}): ${post.excerpt}`,
    ),
    "",
  ]

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
