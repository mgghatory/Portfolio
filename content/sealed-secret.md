---
title: "Sealed Secret"
excerpt: "The core concept relies on asymmetric encryption: You use a Public Key (which is safe to share) to encrypt data, but only the Private Key (which stays safely inside the cluster) can decrypt it."
author: "Muhammad Gamal"
publishedAt: "2026-01-23"
tags: ["Tech", "Development"]
image: "/images/sealed.jpg"
slug: "sealed-secret"
---

# Kubernetes Sealed Secrets: Securely Managing Secrets in GitOps

Managing secrets is one of the biggest challenges when working with Kubernetes, especially in GitOps-based workflows. While Kubernetes provides a native Secret object, storing secrets directly in YAML files introduces serious security risks.
This is where **Kubernetes Sealed Secrets** comes into play.

## The Problem with Kubernetes Secrets

Kubernetes Secret objects are **not encrypted by default**. They are only **Base64-encoded**, which means anyone with access to the file or repository can easily decode them.

### Example

```yaml
apiVersion: v1
kind: Secret
data:
  password: cGFzc3dvcmQ=
```

Decoding it:

```bash
echo cGFzc3dvcmQ= | base64 --decode
```

Output:

```text
password
```

### Why this is dangerous

- Secrets cannot be safely committed to Git repositories
- Anyone with repository access can retrieve sensitive values
- This violates security and compliance best practices

> Kubernetes itself states that Secrets are not encrypted by default and should not be treated as secure storage.

---

## What Is Kubernetes Sealed Secrets?

**Sealed Secrets** is an open-source project created by **Bitnami** that allows you to **encrypt Kubernetes Secrets** so they can be safely stored in Git.

Only the Kubernetes cluster that owns the **private key** can decrypt the secret.

**In simple terms:**

> Encrypted secrets in Git, decrypted secrets inside the cluster.

---

## How Sealed Secrets Work

Sealed Secrets uses **asymmetric cryptography (public/private key encryption)**.

### Main Components

- **kubeseal CLI** – used to encrypt secrets
- **Sealed Secrets Controller** – runs inside the Kubernetes cluster

### Workflow

1. Create a standard Kubernetes Secret locally
2. Encrypt it using the cluster’s public key via kubeseal
3. Commit the encrypted secret (SealedSecret) to Git
4. Apply it to the cluster
5. The controller decrypts it using the private key
6. A regular Kubernetes Secret is created automatically

[interactive:sealed-secrets]

> [!TIP]
> Notice how `kubeseal` uses the cluster's **public key**—meaning CI pipelines and developers can encrypt secrets without ever having read access to the cluster's private decryption key.

---

## Step-by-Step Example

### 1. Install the Sealed Secrets Controller

```bash
kubectl apply -f https://github.com/bitnami-labs/sealed-secrets/releases/latest/download/controller.yaml
```

---

### 2. Create a Kubernetes Secret

```bash
kubectl create secret generic db-secret \
  --from-literal=username=admin \
  --from-literal=password=supersecret \
  --dry-run=client -o yaml > secret.yaml
```

---

### 3. Seal the Secret

```bash
kubeseal --format yaml < secret.yaml > sealed-secret.yaml
```

Example output:

```yaml
apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: db-secret
spec:
  encryptedData:
    password: AgBy...
```

This file is **safe to commit to Git**.

---

### 4. Apply the Sealed Secret

```bash
kubectl apply -f sealed-secret.yaml
```

The Sealed Secrets controller automatically creates the decrypted Kubernetes Secret inside the cluster.

---

## Why Sealed Secrets Are Important

### 🔐 Strong Security

- Secrets are encrypted using public-key cryptography
- Even if a Git repository is compromised, secrets remain protected

### 🚀 GitOps Friendly

- Works seamlessly with tools like **Argo CD** and **Flux**
- Secrets can live alongside manifests in Git
- Full version history and auditability

### 🧠 Least Privilege

- Developers do not need access to raw secret values
- Only the cluster can decrypt the data

### 📦 Lightweight and Simple

- No external service dependency
- Easy to install and maintain
- Ideal for small to medium-sized Kubernetes environments

---

## Sealed Secrets vs Other Secret Management Tools

| Solution        | Complexity | External Dependency | GitOps Friendly |
| --------------- | ---------- | ------------------- | --------------- |
| Sealed Secrets  | Low        | No                  | Yes             |
| HashiCorp Vault | High       | Yes                 | Partial         |
| Mozilla SOPS    | Medium     | No                  | Yes             |

Sealed Secrets are best when:

- You follow GitOps practices
- You want simplicity
- You do not need dynamic or short-lived secrets

---

## Limitations and Considerations

- Sealed Secrets are **cluster-specific**
- Losing the controller’s private key means secrets cannot be recovered
- Private keys **must be backed up**
- Not suitable for dynamic secret rotation

---

## Best Practices

- Back up the Sealed Secrets private key
- Scope secrets to namespaces when possible
- Apply Kubernetes RBAC for defense in depth
- Never commit unsealed secrets, even temporarily

> [!IMPORTANT]
> Always back up the Sealed Secrets controller's TLS private key (`kubectl get secret -n kube-system -l sealedsecrets.bitnami.com/sealed-secrets-key -o yaml`) in a secure vault—if the cluster is rebuilt without it, existing `SealedSecret` manifests cannot be decrypted.

---

## Conclusion

Kubernetes Sealed Secrets provide a **secure, GitOps-friendly approach** to managing sensitive data in Kubernetes. They offer an excellent balance between **security, simplicity, and developer experience**, making them a strong choice for many production workloads.

For many teams, Sealed Secrets are the perfect first step toward secure secret management in Kubernetes.

---

## References

- Bitnami Sealed Secrets – Official GitHub Repository
  [https://github.com/bitnami-labs/sealed-secrets](https://github.com/bitnami-labs/sealed-secrets)

- Sealed Secrets Documentation
  [https://github.com/bitnami-labs/sealed-secrets#readme](https://github.com/bitnami-labs/sealed-secrets#readme)

- Kubernetes Secrets Documentation
  [https://kubernetes.io/docs/concepts/configuration/secret/](https://kubernetes.io/docs/concepts/configuration/secret/)

- GitOps Principles – Weaveworks
  [https://www.weave.works/technologies/gitops/](https://www.weave.works/technologies/gitops/)

- CNCF Kubernetes Security Best Practices
  [https://www.cncf.io/blog/2020/02/19/kubernetes-security-best-practices/](https://www.cncf.io/blog/2020/02/19/kubernetes-security-best-practices/)
