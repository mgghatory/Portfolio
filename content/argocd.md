---
title: "ArgoCD"
excerpt: "In this guide, we will explore what Argo CD is, why it was created, how its architecture works, and provide a step-by-step tutorial on getting started."
author: "Muhammad Gamal"
publishedAt: "2026-01-23"
tags: ["GitOps", "CICD", "ArgoCD", "DevOps", "K8s"]
image: "/images/argocd.png"
slug: "argocd"
---

# ArgoCD

# The Ultimate Guide to Argo CD: Mastering GitOps for Kubernetes

In the modern landscape of cloud-native development, managing Kubernetes deployments efficiently and securely is a top priority. Enter **Argo CD**, a declarative, GitOps-based continuous delivery tool that has revolutionized how developers manage applications on Kubernetes.

In this guide, we will explore what Argo CD is, why it was created, how its architecture works, and provide a step-by-step tutorial on getting started.

## What is Argo CD?

Argo CD is an open-source tool designed specifically for Kubernetes. It functions as a Kubernetes controller that continuously monitors your running applications and compares their **live state** (what is currently running in the cluster) against a desired **target state** defined in a Git repository.

If Argo CD detects a divergence—known as configuration drift—it can automatically synchronize the cluster to match the Git repository, ensuring your infrastructure is self-healing and version-controlled.

### The Shift to GitOps

To understand Argo CD, you must understand **GitOps**. GitOps is a methodology where Git repositories serve as the "single source of truth" for your infrastructure and application definitions.

#### The "Before" Scenario (Traditional CI/CD)

Before tools like Argo CD, a Continuous Integration (CI) tool (like Jenkins or GitLab CI) handled both the build and deployment. This "Push" model had several flaws:

- **Security Risks:** You had to store cluster credentials inside the CI tool to allow it to run `kubectl` commands.
- **Tooling Overhead:** CI runners required installation of tools like Helm and kubectl.
- **Lack of Visibility:** Once the CI tool pushed the manifest, it had no way of knowing if the application actually deployed successfully or if it drifted later.

#### The "After" Scenario (The Argo CD Way)

Argo CD separates the CI and CD processes. The CI tool builds the image and updates the manifest in Git. Argo CD, running _inside_ the cluster, detects the change and pulls the update.

- **Security:** Argo CD runs inside the cluster, so no external credentials are required.
- **Visibility:** It provides a rich dashboard to visualize application health and synchronization status.
- **Disaster Recovery:** Because the entire state is in Git, you can restore a cluster simply by pointing Argo CD to the repository.

---

## Architecture and Key Concepts

Argo CD relies on a few core components and terminologies to function.

### Core Terminology

1.  **Argo CD Application:** A Custom Resource Definition (CRD) that defines the source (Git repo) and the destination (cluster/namespace) for your app.
2.  **Target State:** The desired configuration stored in Git.
3.  **Live State:** The actual state of resources (Pods, Services, etc.) running in the cluster.
4.  **Sync Operation:** The process of making the live state match the target state.
5.  **Refresh:** The process where Argo CD compares the latest code in Git with the live state to figure out what is different.

### How It Works

Argo CD follows a loop to ensure self-healing:

1.  It watches the Git repository and the Kubernetes cluster.
2.  It continuously compares the configuration in Git with the actual Kubernetes objects.
3.  If it finds a mismatch (OutOfSync), it signals Kubernetes to adjust the resources to match Git.

It supports various configuration management tools, including **Helm**, **Kustomize**, **Jsonnet**, and raw **YAML** manifests.

[interactive:argocd-drift]

> [!TIP]
> Try clicking **Scale Down** above while `selfHeal` is enabled to watch ArgoCD detect drift and restore the desired Git replica count automatically.

---

## Tutorial: Getting Started with Argo CD

Let's walk through installing Argo CD and deploying a self-healing application.

### Prerequisites

- A Kubernetes cluster (minikube, kind, or cloud-provider).
- `kubectl` installed and configured.

### Step 1: Install Argo CD

We will install Argo CD using its official manifest. This creates a namespace called `argocd` and deploys the necessary components.

```bash
# Create the namespace
kubectl create namespace argocd

# Apply the installation manifest
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

_Source:_

Wait for the pods to be ready. You can check the status using:

```bash
kubectl get pods -n argocd
```

_Source:_

### Step 2: Access the Dashboard

To access the UI, we need to expose the Argo CD server. For local testing, we can use port-forwarding:

```bash
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

Now, navigate to `https://localhost:8080` in your browser.

**Login Credentials:**
The default username is `admin`. To get the initial password, run the following command to decode the secret created during installation:

```bash
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo
```

_Source:_

### Step 3: Deploy a Self-Healing Application

We will now create an application that Argo CD will manage. We define this declaratively using a YAML file.

Create a file named `application.yaml`:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: guestbook
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/argoproj/argocd-example-apps.git
    targetRevision: HEAD
    path: guestbook
  destination:
    server: https://kubernetes.default.svc
    namespace: default
  syncPolicy:
    automated:
      prune: true # Deletes resources that are no longer in Git
      selfHeal: true # Automatically fixes drift
```

_Source:_

Apply this configuration to your cluster:

```bash
kubectl apply -f application.yaml
```

_Source:_

### Step 4: Verify Self-Healing

Once applied, Argo CD will automatically sync the "guestbook" application.

1.  Check the Argo CD UI; you will see the app status as **Synced** and **Healthy**.
2.  Try to delete a deployment manually to test self-healing:
    ```bash
    kubectl delete deployment guestbook-ui
    ```
3.  Within moments, Argo CD will detect that the `guestbook-ui` deployment is missing (a drift from the Git state) and automatically recreate it.

---

## Best Practices and Anti-Patterns

To get the most out of Argo CD, it is crucial to follow GitOps best practices and avoid common pitfalls.

### Do: Use ApplicationSets

For large organizations, avoid creating individual Application resources manually. Use **ApplicationSets** to logically group applications and automate the generation of Argo CD Application resources.

### Do: Separate Config from Source Code

It is considered a best practice to have two different git repositories: one for the application source code and another for deployment manifest files. This ensures a clean separation of concerns and cleaner commit history.

### Don't: Create Apps via UI for Production

While the "Create New App" button in the UI is great for testing, do not use it for production. These applications are not stored in Git, which violates the core principle of GitOps. **Everything should be stored in Git**, including the Application definitions themselves.

### Don't: Hardcode Sensitive Data

Never hardcode secrets or credentials in your manifest files. Instead, manage them using external secret management tools or seal them before committing to Git.

> [!WARNING]
> Never enable `prune: true` blindly on stateful workloads (databases, PVCs) without testing in staging first—an accidental deletion in Git will delete the live resource.

## Conclusion

Argo CD has become the industry standard for Kubernetes deployments by strictly adhering to GitOps principles. It offers a secure, visible, and automated way to manage infrastructure, ensuring that your production environment always reflects the code in your repository. By leveraging features like auto-syncing and self-healing, teams can reduce downtime and focus on shipping code rather than managing clusters.
