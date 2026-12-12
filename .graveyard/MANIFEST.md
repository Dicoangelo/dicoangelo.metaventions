# Graveyard

Disconnected components archived here per `~/.claude/rules/dead-code-policy.md`.

## FilmStripGallery.tsx

- **Original path:** `src/components/FilmStripGallery.tsx`
- **Archived:** 2026-04-29
- **Capability:** Horizontal-scroll photo strip with 35mm film perforations, snap scrolling, left/right nav arrows, hover scale, light/dark theming.
- **Why disconnected:** Was never imported into any page (5 placeholder image paths, corporate captions). Replaced by `src/components/sections/InTheFieldSection.tsx` for the "in the field" gallery use case, which uses a cleaner editorial grid layout matching the bxl reference.
- **How to recover:** Restore `git mv .graveyard/FilmStripGallery.tsx src/components/FilmStripGallery.tsx`. Reusable as-is for any horizontal-scroll image strip; just supply real `frames[]` and import into a page.

## middleware.ts

- **Original path:** `src/middleware.ts`
- **Archived:** 2026-12-12
- **Capability:** Security header and CSP middleware for all non-static routes.
- **Why disconnected:** Replaced by Next.js 16 `src/proxy.ts` (`export function proxy`) with identical CSP and security headers to resolve the Next.js 16 middleware deprecation warning.
- **How to recover:** Swap back via `git mv .graveyard/middleware.ts src/middleware.ts` and remove `src/proxy.ts`.
