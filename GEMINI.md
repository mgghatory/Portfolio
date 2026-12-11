# Portfolio UI & Component Standards (`shadcn/ui`)

## Stack Context
- **Framework:** Next.js 15 (App Router, RSC enabled), React 19, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (`@import "tailwindcss";` and `@theme inline` in `app/globals.css`)
- **Icons:** `lucide-react`
- **Component Registry:** `shadcn/ui` configured via `components.json` (`style: "new-york"`, `ui` alias `@/components/ui`, `utils` alias `@/lib/utils`)

## Non-Negotiable UI Rules

1. **Registry-First Workflow**
   - Before building any UI feature or section, search the `shadcn` MCP server (or official `shadcn/ui` registry) for existing components and blocks instead of writing custom modals, drawers, tabs, forms, cards, navigation menus, tooltips, or buttons from scratch.

2. **CLI Installation Only**
   - Install missing components strictly via `npx shadcn@latest add <component>` into `components/ui/`.
   - Never hand-copy, recreate, or hallucinate `shadcn/ui` component code.

3. **Reuse & Theme Token Consistency**
   - Always check `components/ui/` first to reuse already-installed primitives before adding or composing new elements.
   - Adhere strictly to semantic theme tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-card`, `text-card-foreground`, `bg-popover`, `text-popover-foreground`, `bg-primary`, `text-primary-foreground`, `bg-secondary`, `text-secondary-foreground`, `bg-accent`, `text-accent-foreground`, `border`, `input`, `ring`) defined in `app/globals.css` rather than hardcoded colors.
   - Ensure all UI changes are responsive across mobile/desktop viewports and accessible (keyboard navigation, focus-visible rings, ARIA labels, semantic HTML).

4. **Verification Gate**
   - After building or updating UI, verify the app compiles cleanly (`npm run typecheck` and `npm run build`) and inspect the rendered portfolio in the browser to confirm layout, light/dark mode contrast, and responsiveness.
