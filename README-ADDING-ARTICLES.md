# Adding New Articles to Your Blog

This guide explains how to add new articles to your blog using the streamlined, interactive workflow.

## 🚀 Quick Start

The process of adding a blog post has been simplified to 3 easy steps:

### 1. Create a New Post

Run the interactive creation tool:

```bash
npm run new-post
```

The script will ask for:

- **Title**: The title of your blog post.
- **Slug**: URL-friendly name (optional, auto-generated from title).
- **Excerpt**: A brief summary.
- **Author**: Your name.
- **Tags**: Comma-separated tags (e.g., "Kubernetes, Guide").

This will generate a new markdown file in the `content/` directory.

### 2. Write Your Content

Open the newly created file in `content/` (e.g., `content/my-new-post.md`) and write your article using Markdown.

You can use all standard Markdown features:

- `# Headers`
- `**Bold**` / `*Italic*`
- Lists (`- item`)
- Code blocks with syntax highlighting
- Images `![Alt](/images/img.png)`

### 3. Sync Your Changes

After writing or editing your post, update the website by running:

```bash
npm run sync-posts
```

This command reads all files in the `content/` folder and updates the website to match them exactly. **Always run this after editing a file manually.**

---

## 🛠️ Available Commands

| Command | Description |
| str | str |
| :--- | :--- |
| `npm run new-post` | Starts the interactive wizard to create a new blog post file. |
| `npm run sync-posts` | Scans `content/` folder and updates the blog. Run this after any manual edits. |

---

## 🎨 Frontmatter Guide

Every markdown file starts with "frontmatter" (metadata) between `---` lines.

```yaml
---
title: "My Awesome Blog Post"
excerpt: "This is a short summary of the post."
author: "Your Name"
publishedAt: "2024-01-25"
tags: ["Tech", "Guide"]
image: "/images/placeholder.jpg"
slug: "my-awesome-blog-post"
---
```

- **title**: The headline of the article.
- **excerpt**: Short description shown on the blog list.
- **author**: The author's name.
- **publishedAt**: The publication date (YYYY-MM-DD).
- **tags**: A list of categories/tags.
- **image**: Path to the featured image (place images in `public/images/`).
- **slug**: The URL path for the post (e.g., `example.com/blog/my-slug`).

---

## ❓ FAQ

**Q: I edited a file but the changes aren't showing up?**
A: You likely need to run `npm run sync-posts` to apply your changes to the application.

**Q: Can I delete a post?**
A: Yes! Simply delete the `.md` file from the `content/` directory, then run `npm run sync-posts` to remove it from the site.

**Q: How do I add images?**
A: Place your image files in the `public/images/` folder. Then reference them in your markdown like this: `![Alt Text](/images/my-image.png)`.

**Happy Blogging! 🚀**
