export type SkillIconKey =
  | "cloud"
  | "container"
  | "server"
  | "settings"
  | "gitBranch"
  | "code"
  | "database"
  | "github"

export interface SkillItem {
  name: string
  icon: SkillIconKey
  proficiency: number
  namespace: string
  podId: string
}

export interface ProjectItem {
  slug: string
  title: string
  description: string
  tech: string[]
  github: string
  image: string
  features: string[]
  architectureTag: string
}

export interface ExperienceItem {
  company: string
  position: string
  period: string
  location: string
  description: string[]
}

export interface CertificationItem {
  name: string
  issuer: string
  url: string
  icon: "aws" | "azure" | "redhat" | "kodekloud"
  accentHex: string
  gradientClass: string
  badgeBgClass: string
  verified: boolean
  date: string
}

export interface DevOpsStage {
  id: string
  label: string
  phase: "dev" | "ops"
  t: number
  colorHex: string
  textClass: string
  bgClass: string
  borderClass: string
  description: string
  tools: string[]
}

export interface CloudRegion {
  id: string
  name: string
  region: string
  lat: number
  lon: number
  latencyMs: number
  isOrigin?: boolean
}

export const PROFILE = {
  name: "Muhammad Gamal",
  initials: "MG",
  role: "DevOps & Cloud Infrastructure Engineer",
  headlineTop: "Architecting",
  headlineAccent: "Cloud Futures",
  tagline:
    "DevOps Engineer specialized in building scalable, automated, and secure infrastructure. Transforming code into reliable production systems.",
  availability: "Available for DevOps & Cloud Roles",
  email: "mgghatory@gmail.com",
  location: "Giza, Egypt",
  cloudRegion: "eg-central-1",
  github: "https://github.com/mujemi26",
  linkedin: "https://linkedin.com/in/mgghatory",
  cvUrl: "https://drive.google.com/file/d/16jHcUuznWBTxmW_R3QYTcrZvjsTiXrde/view?usp=sharing",
  siteUrl: "https://mgghatory.vercel.app",
  aboutParagraphs: [
    "As a proactive and solution-oriented DevOps Engineer, I specialize in building and maintaining robust CI/CD pipelines, implementing Infrastructure as Code, and operating cloud-native platforms across AWS, Azure, and on-premises Kubernetes clusters.",
    "My hands-on experience spans Kubernetes cluster provisioning, GitOps delivery with ArgoCD, containerization with Docker, automation with Terraform and Ansible, and full-stack observability with Prometheus and Grafana.",
    "I focus on eliminating manual toil through reproducible automation, improving deployment velocity, and designing self-healing production systems built for long-term scalability and resilience.",
  ],
  education: {
    degree: "Bachelor of Management Information Systems",
    major: "Major: Business Information Systems",
    institution: "Sadat Academy for Management and Sciences",
  },
} as const

export const SKILL_CATEGORIES: Record<string, SkillItem[]> = {
  "Cloud Platforms": [
    { name: "AWS", icon: "cloud", proficiency: 92, namespace: "cloud-core", podId: "pod-aws-01" },
    { name: "Azure", icon: "cloud", proficiency: 85, namespace: "cloud-core", podId: "pod-az-02" },
    { name: "Google Cloud", icon: "cloud", proficiency: 78, namespace: "cloud-core", podId: "pod-gcp-03" },
  ],
  "DevOps & GitOps": [
    { name: "Kubernetes", icon: "server", proficiency: 94, namespace: "kube-system", podId: "pod-k8s-01" },
    { name: "Docker", icon: "container", proficiency: 95, namespace: "kube-system", podId: "pod-dkr-02" },
    { name: "ArgoCD", icon: "gitBranch", proficiency: 90, namespace: "kube-system", podId: "pod-argo-03" },
    { name: "Jenkins", icon: "settings", proficiency: 86, namespace: "kube-system", podId: "pod-jnk-04" },
  ],
  "Infrastructure & OS": [
    { name: "Terraform", icon: "code", proficiency: 91, namespace: "iac-infra", podId: "pod-tf-01" },
    { name: "Ansible", icon: "settings", proficiency: 88, namespace: "iac-infra", podId: "pod-ans-02" },
    { name: "Linux", icon: "server", proficiency: 93, namespace: "iac-infra", podId: "pod-lnx-03" },
    { name: "VMware", icon: "database", proficiency: 80, namespace: "iac-infra", podId: "pod-vmw-04" },
  ],
  "CI/CD & VCS": [
    { name: "Git", icon: "gitBranch", proficiency: 95, namespace: "ci-pipelines", podId: "pod-git-01" },
    { name: "GitHub", icon: "github", proficiency: 94, namespace: "ci-pipelines", podId: "pod-gh-02" },
    { name: "GitHub Actions", icon: "settings", proficiency: 90, namespace: "ci-pipelines", podId: "pod-gha-03" },
  ],
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "cloud-devops-accelerator",
    title: "Cloud DevOps Accelerator",
    description:
      "End-to-end AWS cloud infrastructure platform with automated CI/CD pipelines, Kubernetes orchestration, Infrastructure as Code, and Prometheus/Grafana observability.",
    tech: ["AWS", "Docker", "Kubernetes", "Jenkins", "Terraform", "Ansible"],
    github: "https://github.com/mujemi26/CloudDevOpsProject",
    image: "/images/design-diagram.png",
    architectureTag: "Multi-Tier AWS + K8s",
    features: [
      "Automated CI/CD pipeline with Jenkins & Docker registries",
      "Kubernetes cluster orchestration with zero-downtime rollouts",
      "Infrastructure as Code provisioning using Terraform & Ansible",
      "Full-stack metrics & alerting with Prometheus and Grafana",
    ],
  },
  {
    slug: "board-game-review-app",
    title: "Board Game Review App",
    description:
      "Containerized full-stack community review platform featuring authentication, dynamic ratings, and automated CI/CD container delivery.",
    tech: ["React", "Node.js", "MongoDB", "Docker", "GitHub Actions"],
    github: "https://github.com/mujemi26/BoardGame-review",
    image: "/images/project-diagram.png",
    architectureTag: "Containerized MERN",
    features: [
      "JWT authentication and role-based user authorization",
      "Multi-stage Docker builds with automated CI pipelines",
      "RESTful API backed by indexed MongoDB collections",
      "Responsive interface built for desktop and mobile",
    ],
  },
  {
    slug: "literary-lens",
    title: "Literary Lens Book Review",
    description:
      "Modern Next.js book discovery and review platform powered by PostgreSQL, Prisma ORM, and automated preview/production deployments.",
    tech: ["Next.js", "PostgreSQL", "Prisma", "TailwindCSS", "Vercel"],
    github: "https://github.com/mujemi26/LiteraryLens",
    image: "/images/literarylens-diagram.png",
    architectureTag: "Full-Stack Edge + SQL",
    features: [
      "Fast search, tagging, and curated book recommendations",
      "Type-safe PostgreSQL schema & migrations with Prisma",
      "Social profiles and persistent community reviews",
      "SEO-friendly SSR/ISR architecture",
    ],
  },
]

export const EXPERIENCES: ExperienceItem[] = [
  {
    company: "Bright Creations",
    position: "Cloud & DevOps Engineer",
    period: "Aug 2026 - Present",
    location: "Cairo, Egypt",
    description: [
      "Design, automate, and maintain cloud infrastructure and CI/CD pipelines that support reliable application delivery.",
      "Manage containerized workloads on Kubernetes using Docker and GitOps practices.",
      "Collaborate with development and operations teams to improve deployment consistency and release speed.",
    ],
  },
  {
    company: "StarCom",
    position: "DevOps Engineer",
    period: "Mar 2025 - Aug 2026",
    location: "On-Premises & Azure",
    description: [
      "Architected and managed a hybrid Kubernetes infrastructure spanning 12 nodes across on-premises hardware and Microsoft Azure, establishing robust control plane and networking protocols.",
      "Implemented ArgoCD to enforce a strict GitOps methodology, centralizing and automating application delivery across local and cloud-based clusters.",
      "Engineered GitHub Actions workflows to fully automate CI/CD pipelines for microservices, ensuring consistent, auditable deployments and reducing manual release times by 60%.",
    ],
  },
  {
    company: "iVolve Technologies",
    position: "DevOps Engineer Intern",
    period: "Dec 2024",
    location: "Cairo, EG",
    description: [
      "Engineered and deployed 5+ automated CI/CD pipelines using Jenkins and Ansible, accelerating overall delivery processes by 30%.",
      "Containerized and deployed 3 core applications using Docker and Kubernetes, increasing infrastructure scalability and reducing environment setup time by 45%.",
    ],
  },
  {
    company: "Giza Food",
    position: "IT Helpdesk",
    period: "May 2024 - Jul 2024",
    location: "Giza, EG",
    description: [
      "Installed, configured, and troubleshot Windows drivers and printers across 150+ enterprise workstations, ensuring 100% system readiness with zero operational downtime.",
      "Resolved user issues with an 85% first-call resolution rate, significantly reducing downtime.",
      "Administered user account management, streamlining processes to improve security and employee accessibility.",
    ],
  },
]

export const CERTIFICATIONS: CertificationItem[] = [
  {
    name: "AWS Cloud Practitioner",
    issuer: "Amazon Web Services",
    url: "https://www.credly.com/badges/ee4ec1d1-bce0-48bc-a044-fe8df55ab759",
    icon: "aws",
    accentHex: "#f59e0b",
    gradientClass: "from-orange-500 to-amber-500",
    badgeBgClass: "bg-orange-500/10 dark:bg-orange-500/15",
    verified: true,
    date: "2024",
  },
  {
    name: "Azure AZ-900",
    issuer: "Microsoft",
    url: "https://learn.kodekloud.com/certificate/65866445-6adb-4a29-95c9-13f9bc8cad31",
    icon: "azure",
    accentHex: "#0f766e",
    gradientClass: "from-emerald-700 to-teal-700",
    badgeBgClass: "bg-emerald-500/10 dark:bg-emerald-500/15",
    verified: true,
    date: "2024",
  },
  {
    name: "Red Hat System Administration",
    issuer: "Red Hat",
    url: "https://drive.google.com/file/d/1Teu8BzgnxmINpNnLz29K1bhoH6OVRf8h/view",
    icon: "redhat",
    accentHex: "#ef4444",
    gradientClass: "from-red-600 to-rose-700",
    badgeBgClass: "bg-red-500/10 dark:bg-red-500/15",
    verified: true,
    date: "2024",
  },
  {
    name: "DevOps Pre-Requisite Course",
    issuer: "KodeKloud",
    url: "https://learn.kodekloud.com/certificate/2b9cdf3f-0927-4bf0-a049-2a8aa7dd498b",
    icon: "kodekloud",
    accentHex: "#15803d",
    gradientClass: "from-emerald-700 to-green-800",
    badgeBgClass: "bg-emerald-500/10 dark:bg-emerald-500/15",
    verified: true,
    date: "2024",
  },
]

export const DEVOPS_STAGES: DevOpsStage[] = [
  {
    id: "plan",
    label: "Plan",
    phase: "dev",
    t: 0.08,
    colorHex: "#57534e",
    textClass: "text-stone-700 dark:text-stone-300",
    bgClass: "bg-stone-500/10",
    borderClass: "border-stone-500/30",
    description: "Architecture design, capacity planning, and SLO-driven engineering roadmaps.",
    tools: ["ADRs", "GitHub Issues", "System Design"],
  },
  {
    id: "code",
    label: "Code",
    phase: "dev",
    t: 0.21,
    colorHex: "#15803d",
    textClass: "text-emerald-700 dark:text-emerald-400",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/30",
    description: "Clean infrastructure modules, Git branching strategies, and peer-reviewed PRs.",
    tools: ["Git", "Terraform HCL", "TypeScript"],
  },
  {
    id: "build",
    label: "Build",
    phase: "dev",
    t: 0.34,
    colorHex: "#8b5cf6",
    textClass: "text-violet-500 dark:text-violet-400",
    bgClass: "bg-violet-500/10",
    borderClass: "border-violet-500/30",
    description: "Deterministic multi-stage container builds and immutable OCI artifact packaging.",
    tools: ["Docker", "BuildKit", "GHCR"],
  },
  {
    id: "test",
    label: "Test",
    phase: "dev",
    t: 0.44,
    colorHex: "#ec4899",
    textClass: "text-pink-500 dark:text-pink-400",
    bgClass: "bg-pink-500/10",
    borderClass: "border-pink-500/30",
    description: "Automated CI gates, IaC linting, Trivy vulnerability scans, and integration suites.",
    tools: ["GitHub Actions", "Jenkins", "Trivy"],
  },
  {
    id: "release",
    label: "Release",
    phase: "ops",
    t: 0.58,
    colorHex: "#f43f5e",
    textClass: "text-rose-500 dark:text-rose-400",
    bgClass: "bg-rose-500/10",
    borderClass: "border-rose-500/30",
    description: "Semantic versioning, signed Helm charts, and sealed secret promotion.",
    tools: ["Helm", "Sealed Secrets", "SemVer"],
  },
  {
    id: "deploy",
    label: "Deploy",
    phase: "ops",
    t: 0.71,
    colorHex: "#f97316",
    textClass: "text-orange-500 dark:text-orange-400",
    bgClass: "bg-orange-500/10",
    borderClass: "border-orange-500/30",
    description: "Pull-based GitOps synchronization and zero-downtime progressive rollouts.",
    tools: ["ArgoCD", "Kubernetes", "Ansible"],
  },
  {
    id: "operate",
    label: "Operate",
    phase: "ops",
    t: 0.84,
    colorHex: "#eab308",
    textClass: "text-amber-500 dark:text-amber-400",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/30",
    description: "Self-healing node pools, autoscaling, backup policies, and RBAC hardening.",
    tools: ["AWS EKS", "Linux", "Terraform"],
  },
  {
    id: "monitor",
    label: "Monitor",
    phase: "ops",
    t: 0.95,
    colorHex: "#15803d",
    textClass: "text-emerald-700 dark:text-emerald-400",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/30",
    description: "Real-time Prometheus metrics, Grafana dashboards, and proactive alert routing.",
    tools: ["Prometheus", "Grafana", "Alertmanager"],
  },
]

export const CLOUD_REGIONS: CloudRegion[] = [
  { id: "home", name: "Giza, EG (Origin)", region: "eg-central-1", lat: 30.0131, lon: 31.2089, latencyMs: 4, isOrigin: true },
  { id: "eu-central", name: "Frankfurt", region: "eu-central-1", lat: 50.1109, lon: 8.6821, latencyMs: 42 },
  { id: "us-east", name: "N. Virginia", region: "us-east-1", lat: 39.0438, lon: -77.4874, latencyMs: 128 },
  { id: "us-west", name: "N. California", region: "us-west-1", lat: 37.3382, lon: -121.8863, latencyMs: 165 },
  { id: "ap-southeast", name: "Singapore", region: "ap-southeast-1", lat: 1.3521, lon: 103.8198, latencyMs: 185 },
  { id: "sa-east", name: "São Paulo", region: "sa-east-1", lat: -23.5505, lon: -46.6333, latencyMs: 210 },
]
