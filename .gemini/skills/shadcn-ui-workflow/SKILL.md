---
name: shadcn-ui-workflow
description: Registry-first shadcn/ui workflow for building and updating UI components in this portfolio. Use before creating or modifying any UI primitive, layout section, modal, form, navigation, or interactive component.
---

# shadcn/ui Portfolio Workflow

Use this workflow whenever creating, refactoring, or styling UI components and sections in `/Users/mujimmy/mgghatory-portfolio`.

## Stack & Configuration Paths
- **Config:** `components.json` (`style: "new-york"`, Tailwind CSS v4 CSS-first, `iconLibrary: "lucide"`)
- **Theme Tokens:** `app/globals.css` (`:root` and `.dark` HSL CSS variables mapped via `@theme inline`)
- **UI Primitives Directory:** `components/ui/` (`@/components/ui`)
- **Class Utility:** `lib/utils.ts` (`cn`)

## Required 4-Step Workflow

### 1. Registry-First Search
- Before implementing any UI primitive or pattern (modals, sheets/drawers, tabs, forms, cards, navigation menus, tooltips, badges, buttons, separators, etc.), query the `shadcn` MCP server (or official shadcn/ui registry) for existing components and blocks.
- Do not write custom primitives from scratch when an official `shadcn/ui` component or block exists.

### 2. Inspect & Reuse Installed Primitives
- Check `components/ui/` first to reuse already-installed components.
- Compose existing primitives (`Button`, `Badge`, `Card`, `Dialog`, `Sheet`, `Tooltip`, `Separator`, etc.) rather than duplicating markup or styling.

### 3. Install Missing Components via CLI Only
- Install any needed component exclusively through the CLI:
  ```bash
  npx shadcn@latest add <component>
  ```
- Never hand-copy or hallucinate component implementations into `components/ui/`.
- Do not pass `--overwrite` blindly if custom tokens or customized UI primitives already exist; inspect diffs before accepting overwrites to `app/globals.css` or existing `components/ui/` files.

### 4. Enforce Semantic Tokens, Accessibility & Verification
- Style strictly with semantic Tailwind tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-card`, `text-card-foreground`, `border`, `bg-primary`, `text-primary-foreground`, `ring`, etc.) rather than hardcoded hex/RGB colors, so light and dark modes stay consistent.
- Ensure responsive layout behavior and full accessibility (keyboard navigation, focus rings, semantic landmarks, contrast).
- Run typechecking and production build verification after UI changes:
  ```bash
  npm run typecheck
  npm run build
  ```
- Visually inspect the rendered portfolio in the browser to verify layout, light/dark mode contrast, and responsiveness across viewports.
