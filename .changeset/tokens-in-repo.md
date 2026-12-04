---
'@anm/design-system': minor
---

Tokens move into the repository as the source of truth: `tokens/` holds every token as W3C DTCG JSON (one file per Figma collection and mode, text styles and shadows included), changed by pull request. `npm run tokens` validates and regenerates `src/tokens/*`, now including `src/tokens/tokens.json` (every token resolved per mode); `npm run tokens:figma` writes the scripts that push variables and styles into Figma. A token lint (`npm run lint:tokens`, in CI) rejects raw Tailwind type sizes, bare spacing, palette colours, arbitrary colours and `ring-*`; every component now uses token classes only (`text-body-default` for `text-sm`, `p-16px` for `p-4` …), pixel-identical to before.
