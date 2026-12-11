export type ArchitectureLayer =
  | "edge"
  | "compute"
  | "gitops"
  | "data"
  | "observability"

export type ArchitectureIconKey =
  | "globe"
  | "shield"
  | "server"
  | "container"
  | "gitBranch"
  | "database"
  | "activity"
  | "workflow"
  | "layers"
  | "cloud"
  | "lock"
  | "terminal"

export interface ArchitectureNodeDetails {
  role: string
  protocol: string
  note: string
}

export interface ArchitectureNode {
  id: string
  label: string
  sublabel: string
  layer: ArchitectureLayer
  icon: ArchitectureIconKey
  x: number
  y: number
  details: ArchitectureNodeDetails
}

export interface ArchitectureEdge {
  id: string
  from: string
  to: string
  label: string
  animated?: boolean
}

export interface ArchitectureView {
  id: string
  label: string
  description: string
  nodes: ArchitectureNode[]
  edges: ArchitectureEdge[]
}

export interface ProjectArchitecture {
  projectSlug: string
  summary: string
  views: ArchitectureView[]
}

export const LAYER_META: Record<
  ArchitectureLayer,
  { label: string; shortLabel: string; dotClass: string }
> = {
  edge: {
    label: "Ingress & Edge",
    shortLabel: "Edge",
    dotClass: "bg-sky-500",
  },
  compute: {
    label: "Compute & Containers",
    shortLabel: "Compute",
    dotClass: "bg-primary",
  },
  gitops: {
    label: "CI/CD & IaC",
    shortLabel: "CI/CD",
    dotClass: "bg-violet-500",
  },
  data: {
    label: "Storage & Registry",
    shortLabel: "Storage",
    dotClass: "bg-amber-500",
  },
  observability: {
    label: "Observability",
    shortLabel: "Metrics",
    dotClass: "bg-emerald-500",
  },
}

export const PROJECT_ARCHITECTURES: Record<string, ProjectArchitecture> = {
  "cloud-devops-accelerator": {
    projectSlug: "cloud-devops-accelerator",
    summary:
      "Multi-tier AWS infrastructure provisioned via Terraform and Ansible, running containerized workloads on Kubernetes with Jenkins CI/CD and Prometheus/Grafana observability.",
    views: [
      {
        id: "runtime",
        label: "Runtime Traffic Flow",
        description:
          "Ingress routing from AWS edge into Kubernetes workloads, container image pulls, and Prometheus/Grafana telemetry scraping.",
        nodes: [
          {
            id: "aws-alb",
            label: "AWS Load Balancer",
            sublabel: "TLS Edge / VPC",
            layer: "edge",
            icon: "cloud",
            x: 20,
            y: 40,
            details: {
              role: "Terminates external TLS traffic at the AWS VPC perimeter and distributes requests across healthy cluster nodes.",
              protocol: "HTTPS :443 -> HTTP :80",
              note: "Scoped within Terraform-managed VPC subnets and security groups.",
            },
          },
          {
            id: "k8s-ingress",
            label: "K8s Ingress",
            sublabel: "Cluster Routing",
            layer: "edge",
            icon: "globe",
            x: 295,
            y: 40,
            details: {
              role: "Maps host/path rules to internal Kubernetes Service endpoints across namespaces.",
              protocol: "HTTP / ClusterIP",
              note: "Separates external exposure from internal pod network addressing.",
            },
          },
          {
            id: "k8s-pods",
            label: "K8s Workloads",
            sublabel: "Rolling Pods",
            layer: "compute",
            icon: "server",
            x: 570,
            y: 40,
            details: {
              role: "Runs containerized application replicas orchestrated by Kubernetes Deployments with rolling updates.",
              protocol: "TCP / Pod Network",
              note: "Configured for zero-downtime rollouts and liveness/readiness probes.",
            },
          },
          {
            id: "docker-reg",
            label: "Docker Registry",
            sublabel: "OCI Artifacts",
            layer: "data",
            icon: "container",
            x: 845,
            y: 40,
            details: {
              role: "Stores versioned multi-stage Docker images built by the Jenkins CI pipeline.",
              protocol: "HTTPS / OCI Pull",
              note: "Immutable image tags keep cluster rollbacks deterministic.",
            },
          },
          {
            id: "prometheus",
            label: "Prometheus",
            sublabel: "Metrics & Alerts",
            layer: "observability",
            icon: "activity",
            x: 570,
            y: 224,
            details: {
              role: "Collects time-series metrics from cluster nodes, pods, and application endpoints and evaluates alerting rules.",
              protocol: "HTTP /metrics Scrape",
              note: "Drives proactive alerting before workload degradation impacts users.",
            },
          },
          {
            id: "grafana",
            label: "Grafana",
            sublabel: "Dashboards",
            layer: "observability",
            icon: "layers",
            x: 845,
            y: 224,
            details: {
              role: "Visualizes cluster health, pod resource saturation, and pipeline telemetry from Prometheus.",
              protocol: "HTTP / PromQL",
              note: "Provides unified operational dashboards across compute and networking.",
            },
          },
        ],
        edges: [
          {
            id: "e-alb-ingress",
            from: "aws-alb",
            to: "k8s-ingress",
            label: "HTTPS / TLS",
            animated: true,
          },
          {
            id: "e-ingress-pods",
            from: "k8s-ingress",
            to: "k8s-pods",
            label: "ClusterIP",
            animated: true,
          },
          {
            id: "e-pods-reg",
            from: "k8s-pods",
            to: "docker-reg",
            label: "OCI Pull",
          },
          {
            id: "e-pods-prom",
            from: "k8s-pods",
            to: "prometheus",
            label: "Scrape /metrics",
            animated: true,
          },
          {
            id: "e-prom-graf",
            from: "prometheus",
            to: "grafana",
            label: "PromQL",
          },
        ],
      },
      {
        id: "cicd",
        label: "CI/CD & IaC Pipeline",
        description:
          "Automated build and container delivery with Jenkins alongside declarative AWS provisioning via Terraform and Ansible.",
        nodes: [
          {
            id: "git-repo",
            label: "Git Repository",
            sublabel: "App + IaC Source",
            layer: "gitops",
            icon: "gitBranch",
            x: 20,
            y: 40,
            details: {
              role: "Version-controlled source of truth for application code, Dockerfiles, Terraform modules, and Ansible playbooks.",
              protocol: "Git / SSH + HTTPS",
              note: "Triggers automated pipeline execution on branch commits.",
            },
          },
          {
            id: "jenkins",
            label: "Jenkins CI",
            sublabel: "Build & Package",
            layer: "gitops",
            icon: "workflow",
            x: 295,
            y: 40,
            details: {
              role: "Executes automated tests, builds Docker images, and coordinates deployment stages.",
              protocol: "Webhook -> Pipeline",
              note: "Standardizes repeatable build and release checks.",
            },
          },
          {
            id: "docker-reg-ci",
            label: "Docker Registry",
            sublabel: "Image Push",
            layer: "data",
            icon: "container",
            x: 570,
            y: 40,
            details: {
              role: "Receives tagged container artifacts from Jenkins and serves verified images to cluster nodes.",
              protocol: "HTTPS / Docker Push",
              note: "Decouples build servers from runtime cluster nodes.",
            },
          },
          {
            id: "k8s-cluster",
            label: "AWS K8s Cluster",
            sublabel: "Target Runtime",
            layer: "compute",
            icon: "server",
            x: 845,
            y: 132,
            details: {
              role: "Orchestrates application pods on Terraform-provisioned AWS compute configured by Ansible.",
              protocol: "Kube API :6443",
              note: "Applies rolling Deployment updates with zero downtime.",
            },
          },
          {
            id: "terraform",
            label: "Terraform",
            sublabel: "AWS Provisioning",
            layer: "gitops",
            icon: "layers",
            x: 295,
            y: 224,
            details: {
              role: "Declaratively provisions VPC networking, subnets, security groups, and EC2/cluster infrastructure on AWS.",
              protocol: "AWS Provider API",
              note: "Maintains reproducible infrastructure state across environments.",
            },
          },
          {
            id: "ansible",
            label: "Ansible",
            sublabel: "Node Config",
            layer: "gitops",
            icon: "terminal",
            x: 570,
            y: 224,
            details: {
              role: "Configures provisioned Linux hosts, container runtimes, and Kubernetes prerequisites idempotently.",
              protocol: "SSH / Playbooks",
              note: "Eliminates configuration drift on host OS packages and services.",
            },
          },
        ],
        edges: [
          {
            id: "e-git-jenkins",
            from: "git-repo",
            to: "jenkins",
            label: "Webhook",
            animated: true,
          },
          {
            id: "e-jenkins-reg",
            from: "jenkins",
            to: "docker-reg-ci",
            label: "OCI Push",
            animated: true,
          },
          {
            id: "e-reg-k8s",
            from: "docker-reg-ci",
            to: "k8s-cluster",
            label: "Rollout",
            animated: true,
          },
          {
            id: "e-tf-ans",
            from: "terraform",
            to: "ansible",
            label: "Inventory",
          },
          {
            id: "e-ans-k8s",
            from: "ansible",
            to: "k8s-cluster",
            label: "Provision Host",
            animated: true,
          },
        ],
      },
    ],
  },
  "board-game-review-app": {
    projectSlug: "board-game-review-app",
    summary:
      "Containerized MERN community review platform with JWT authorization, indexed MongoDB persistence, multi-stage Docker images, and GitHub Actions CI.",
    views: [
      {
        id: "runtime",
        label: "Runtime Traffic Flow",
        description:
          "Client SPA interactions routed through an authenticated Node.js REST API to indexed MongoDB collections.",
        nodes: [
          {
            id: "react-spa",
            label: "React Frontend",
            sublabel: "Responsive Client",
            layer: "edge",
            icon: "globe",
            x: 60,
            y: 52,
            details: {
              role: "Serves interactive rating, review, and user flows across desktop and mobile viewports.",
              protocol: "HTTPS / JSON",
              note: "Attaches JWT bearer tokens for protected user actions.",
            },
          },
          {
            id: "node-api",
            label: "Node.js API",
            sublabel: "JWT + RBAC",
            layer: "compute",
            icon: "server",
            x: 430,
            y: 52,
            details: {
              role: "Handles RESTful endpoints, JWT authentication, and role-based authorization checks.",
              protocol: "HTTP REST + JWT",
              note: "Enforces validation and role checks before database mutations.",
            },
          },
          {
            id: "mongodb",
            label: "MongoDB",
            sublabel: "Indexed Store",
            layer: "data",
            icon: "database",
            x: 800,
            y: 52,
            details: {
              role: "Persists board game listings, user accounts, and review documents using indexed queries.",
              protocol: "MongoDB Wire :27017",
              note: "Collection indexes keep rating aggregations and lookups fast.",
            },
          },
          {
            id: "docker-runtime",
            label: "Docker Runtime",
            sublabel: "Multi-Stage Build",
            layer: "compute",
            icon: "container",
            x: 430,
            y: 224,
            details: {
              role: "Packages frontend and backend services in lean multi-stage containers for parity across environments.",
              protocol: "OCI Container",
              note: "Minimizes image footprint by separating build and runtime stages.",
            },
          },
        ],
        edges: [
          {
            id: "e-spa-api",
            from: "react-spa",
            to: "node-api",
            label: "REST + JWT",
            animated: true,
          },
          {
            id: "e-api-mongo",
            from: "node-api",
            to: "mongodb",
            label: "Indexed Query",
            animated: true,
          },
          {
            id: "e-dkr-api",
            from: "docker-runtime",
            to: "node-api",
            label: "Container Host",
          },
        ],
      },
      {
        id: "cicd",
        label: "CI/CD Pipeline",
        description:
          "Automated container build and verification workflow powered by GitHub Actions and multi-stage Dockerfiles.",
        nodes: [
          {
            id: "github-src",
            label: "GitHub Repo",
            sublabel: "PR & Main",
            layer: "gitops",
            icon: "gitBranch",
            x: 20,
            y: 132,
            details: {
              role: "Hosts application source, Dockerfile definitions, and workflow YAML manifests.",
              protocol: "Git Push / PR",
              note: "Triggers CI checks automatically on every push and pull request.",
            },
          },
          {
            id: "gh-actions",
            label: "GitHub Actions",
            sublabel: "CI Workflow",
            layer: "gitops",
            icon: "workflow",
            x: 295,
            y: 132,
            details: {
              role: "Runs dependency installation, build checks, and automated Docker image builds.",
              protocol: "Workflow Runner",
              note: "Ensures every merge produces a verified build artifact.",
            },
          },
          {
            id: "docker-build",
            label: "Docker Build",
            sublabel: "Multi-Stage OCI",
            layer: "compute",
            icon: "container",
            x: 570,
            y: 132,
            details: {
              role: "Compiles application bundles in a builder stage and copies only runtime artifacts.",
              protocol: "Docker BuildKit",
              note: "Keeps final container layers small and reproducible.",
            },
          },
          {
            id: "container-host",
            label: "Container Host",
            sublabel: "Runtime Target",
            layer: "edge",
            icon: "cloud",
            x: 845,
            y: 132,
            details: {
              role: "Deploys the verified multi-stage container image with environment-injected configuration.",
              protocol: "HTTPS / Container",
              note: "Separates build-time secrets from runtime environment variables.",
            },
          },
        ],
        edges: [
          {
            id: "e-src-gha",
            from: "github-src",
            to: "gh-actions",
            label: "Push / PR",
            animated: true,
          },
          {
            id: "e-gha-dkr",
            from: "gh-actions",
            to: "docker-build",
            label: "Buildx",
            animated: true,
          },
          {
            id: "e-dkr-host",
            from: "docker-build",
            to: "container-host",
            label: "OCI Delivery",
            animated: true,
          },
        ],
      },
    ],
  },
  "literary-lens": {
    projectSlug: "literary-lens",
    summary:
      "Next.js SSR/ISR book discovery platform backed by type-safe Prisma ORM, PostgreSQL migrations, and automated Vercel preview/production deployments.",
    views: [
      {
        id: "runtime",
        label: "Runtime Traffic Flow",
        description:
          "Edge-cached SSR/ISR rendering through Next.js App Router connected to PostgreSQL via Prisma ORM.",
        nodes: [
          {
            id: "vercel-edge",
            label: "Vercel Edge",
            sublabel: "CDN + Routing",
            layer: "edge",
            icon: "globe",
            x: 20,
            y: 132,
            details: {
              role: "Serves cached ISR pages, static assets, and TLS termination close to readers.",
              protocol: "HTTPS / HTTP2",
              note: "Improves SEO crawlability and first-byte response times.",
            },
          },
          {
            id: "nextjs-ssr",
            label: "Next.js SSR/ISR",
            sublabel: "App Rendering",
            layer: "compute",
            icon: "layers",
            x: 295,
            y: 132,
            details: {
              role: "Renders book discovery views, search/tag filters, and user review pages on demand or via ISR.",
              protocol: "Server Components",
              note: "SEO-friendly rendering with fast client hydration.",
            },
          },
          {
            id: "prisma-orm",
            label: "Prisma ORM",
            sublabel: "Type-Safe Client",
            layer: "compute",
            icon: "lock",
            x: 570,
            y: 132,
            details: {
              role: "Provides compile-time type-safe queries and structured relational access for reviews and profiles.",
              protocol: "Generated Client",
              note: "Prevents schema drift between TypeScript types and SQL tables.",
            },
          },
          {
            id: "postgres-db",
            label: "PostgreSQL",
            sublabel: "Relational Store",
            layer: "data",
            icon: "database",
            x: 845,
            y: 132,
            details: {
              role: "Persists books, user profiles, tags, and community reviews with relational integrity.",
              protocol: "PostgreSQL :5432",
              note: "Managed through versioned Prisma schema migrations.",
            },
          },
        ],
        edges: [
          {
            id: "e-edge-next",
            from: "vercel-edge",
            to: "nextjs-ssr",
            label: "SSR / ISR",
            animated: true,
          },
          {
            id: "e-next-prisma",
            from: "nextjs-ssr",
            to: "prisma-orm",
            label: "Typed Query",
            animated: true,
          },
          {
            id: "e-prisma-pg",
            from: "prisma-orm",
            to: "postgres-db",
            label: "SQL / TLS",
            animated: true,
          },
        ],
      },
      {
        id: "cicd",
        label: "Preview & Release Flow",
        description:
          "Automated Prisma schema validation and Vercel preview-to-production deployment pipeline.",
        nodes: [
          {
            id: "git-pr",
            label: "Git Branch / PR",
            sublabel: "GitHub Trigger",
            layer: "gitops",
            icon: "gitBranch",
            x: 20,
            y: 132,
            details: {
              role: "Captures application and Prisma schema updates via pull requests.",
              protocol: "Git Webhook",
              note: "Each PR automatically receives an isolated preview deployment.",
            },
          },
          {
            id: "prisma-migrate",
            label: "Prisma Migrate",
            sublabel: "Schema Sync",
            layer: "data",
            icon: "database",
            x: 295,
            y: 132,
            details: {
              role: "Applies deterministic SQL migrations and regenerates the typed Prisma Client.",
              protocol: "SQL Migrations",
              note: "Validates relational constraints prior to app build.",
            },
          },
          {
            id: "vercel-ci",
            label: "Vercel Build",
            sublabel: "Next.js + CSS",
            layer: "gitops",
            icon: "workflow",
            x: 570,
            y: 132,
            details: {
              role: "Runs typechecking and compiles Next.js static, ISR, and server routes.",
              protocol: "Build Pipeline",
              note: "Blocks broken builds from promoting to production.",
            },
          },
          {
            id: "vercel-prod",
            label: "Preview & Prod",
            sublabel: "Edge Promotion",
            layer: "edge",
            icon: "cloud",
            x: 845,
            y: 132,
            details: {
              role: "Publishes immutable preview URLs for PRs and promotes main branch builds to production.",
              protocol: "HTTPS Edge",
              note: "Supports instant rollback to previous immutable deployments.",
            },
          },
        ],
        edges: [
          {
            id: "e-pr-mig",
            from: "git-pr",
            to: "prisma-migrate",
            label: "Schema Check",
            animated: true,
          },
          {
            id: "e-mig-vci",
            from: "prisma-migrate",
            to: "vercel-ci",
            label: "Client Gen",
            animated: true,
          },
          {
            id: "e-vci-prod",
            from: "vercel-ci",
            to: "vercel-prod",
            label: "Atomic Deploy",
            animated: true,
          },
        ],
      },
    ],
  },
}

export function getArchitectureBySlug(slug: string): ProjectArchitecture | undefined {
  return PROJECT_ARCHITECTURES[slug]
}
