import type { Metadata } from "next"
import { getAllPosts } from "@/lib/blog"
import { BlogExplorer } from "@/components/BlogExplorer"

export const metadata: Metadata = {
  title: "DevOps Insights & Blog | Muhammad Gamal",
  description:
    "Engineering notes on Kubernetes, ArgoCD GitOps, Sealed Secrets, Terraform, and cloud-native infrastructure.",
}

export default function BlogPage() {
  const posts = getAllPosts()
  return <BlogExplorer posts={posts} />
}
