---
name: build-ui
description: Build a UI-only page or component for the Souk marketplace with mock data, following docs/design-system.md and existing components.
argument-hint: <describe the UI feature>
---

Build for Souk: $ARGUMENTS (if empty, ask what to build and stop).

1. Read docs/design-system.md, app/, components/, lib/. Reuse existing parts (product card, seller badge, rating, cart).
2. Show a short plan (files, layout, states) and WAIT for approval.
3. Rules:
   - UI only, typed mock data in lib/. No DB, API, server actions, auth, payments, uploads.
   - Show the seller on every product; cart grouped by seller.
   - Server components by default; shadcn/ui + lucide-react; design tokens only; Unsplash images via next/image.
   - Mobile first (375/768/1280, no horizontal scroll). Accessible: one h1, labels, focus rings, keyboard, WCAG AA.
   - Loading, empty, not-found states; metadata; original copy (never Etsy/Farfetch).
4. Add e2e/<feature>.spec.ts (@playwright/test, role locators): loads, interactions, keyboard, empty state, no overflow at 375px. Ask before installing Playwright.
5. Run pnpm lint, typecheck, build, test:e2e. Fix causes, don't skip. Summarise files and URLs.
