# Graveyard

Disconnected components archived here per `~/.claude/rules/dead-code-policy.md`.

## FilmStripGallery.tsx

- **Original path:** `src/components/FilmStripGallery.tsx`
- **Archived:** 2026-04-29
- **Capability:** Horizontal-scroll photo strip with 35mm film perforations, snap scrolling, left/right nav arrows, hover scale, light/dark theming.
- **Why disconnected:** Was never imported into any page (5 placeholder image paths, corporate captions). Replaced by `src/components/sections/InTheFieldSection.tsx` for the "in the field" gallery use case, which uses a cleaner editorial grid layout matching the bxl reference.
- **How to recover:** Restore `git mv .graveyard/FilmStripGallery.tsx src/components/FilmStripGallery.tsx`. Reusable as-is for any horizontal-scroll image strip; just supply real `frames[]` and import into a page.

## src/app/opengraph-image.tsx + src/app/twitter-image.tsx

- **Original path:** `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx`
- **Capability:** Edge `ImageResponse` that rendered a 1200x630 "DA" monogram card for `og:image` and `twitter:image`.
- **Why disconnected (2026-12-03):** Next.js file-based metadata images override `metadata.openGraph.images`, so the static Black Amethyst founder card (`public/og-founder-black-amethyst.png`, generator in `scripts/og/make_og.py`) could not take effect while these routes existed.
- **How to reconnect:** `git mv` both files back to `src/app/`. They will win over the `images` set in `src/app/layout.tsx` again.
