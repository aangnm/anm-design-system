# Timeline

> An ordered event history per account — payments, reconciliations, transfers — a colored marker per event type joined by a connecting line, with a relative timestamp and one line of detail per entry. Event colors reuse the semantic palette already established by Benchmark Table’s tier chips (success/info/warning), not a new marker palette.

## When to use

**Use it when** showing an ordered history of events for one record.

**Try instead:** Table for comparing events across columns; Run Card for an agent's steps.

## Import

```tsx
import { Timeline } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `entries` | `TimelineEntry[]` | yes |  |

Also accepts every attribute of `HTMLAttributes<HTMLOListElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

An ordered list; each event has a title in words, so the marker colour is never the only cue.

## Design notes (from Figma)

Why — speculative rather than a confirmed gap: inferred from sample copy already present in Drawer (a reconciliation task) and Benchmark Table, not from a screen that has actually needed one yet. Kept intentionally simple — no filtering, grouping, or pagination modeled here; those are real questions the first real usage should answer, not assumptions worth guessing at now.

Hit area — not interactive. If entries open a detail, each entry is the target. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/pago-recibido--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2406-76 (Timeline, Product Patterns page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Timeline/Timeline.tsx
