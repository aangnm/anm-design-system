---
'@anm/design-system': minor
---

New exports for apps with their own Tailwind v4 build: `@anm/design-system/theme.css` (tokens, `@theme`, the state-layer, focus-ring and status-edge utilities, motion, high contrast and reduced motion, without Tailwind itself), so app code can use `bg-surface-page`, `p-16px`, `text-body-default` and the rest; it also points Tailwind at the components, so it replaces `styles.css` rather than adding to it. `@anm/design-system/tokens.json` exports every token resolved per mode. `styles.css` is unchanged for apps without Tailwind.
