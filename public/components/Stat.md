# Stat

> Single KPI: label, value, and a delta/trend indicator.

## When to use

**Use it when** showing one key figure with its label and change.

**Try instead:** Metric Card for a dashboard KPI card; Gauge Chart for a value against a target.

## Import

```tsx
import { Stat } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `label` | `ReactNode` | no |  |
| `value` | `ReactNode` | no |  |
| `delta` | `ReactNode` | no | Delta shown under the value, e.g. "12,5 %". |
| `trend` | `StatTrend` | no | Colour + arrow for the delta: up = ▲ success, down = ▼ error, neutral = muted (no arrow). |
| `deltaCaption` | `ReactNode` | no | Caption after the delta, e.g. "vs. last month". |
| `state` | `StatState` | no |  |
| `emptyMessage` | `string` | no |  |
| `errorMessage` | `string` | no |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

Label, value and change as text; the arrow shows direction, so keep the delta itself readable (“+12.5%”).

## Design notes (from Figma)

Why — Carries its own Empty and Error copy because a KPI with no data must say so — a blank number reads as zero, which is a different and wrong claim. Every non-Default variant is padded to the Default's height on purpose: without that, swapping a populated card for its Empty state collapsed the container and the whole layout jumped.

Hit area — not interactive. If a stat becomes a link, the whole block is the target. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/data-display-stat--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2221-40 (Stat, Data Display page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Stat/Stat.tsx
