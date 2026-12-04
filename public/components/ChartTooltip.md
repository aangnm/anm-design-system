# ChartTooltip

> Crosshair/hover readout for line & area charts. Header = x value; one row per series (color dot + label + value). surface/container-high + shadow-md; values wear text/primary, tabular.

## When to use

**Use it when** a chart shows exact values on hover or tap.

**Try instead:** Tooltip for a control's name; Legend for the series key.

## Import

```tsx
import { ChartTooltip } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `heading` | `string` | yes | Header — the x value being read (e.g. a date). |
| `rows` | `ChartTooltipRow[]` | yes |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

A visual readout. Charts keep their values in the aria-label, so nothing is only in the tooltip.

## Design notes (from Figma)

Why — One row per series with a colour dot, so the reading never depends on matching a line's colour by eye across the plot.

Hit area — not interactive; it only appears on hover or focus of a data point. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/data-display-chart-tooltip--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2305-42 (Chart Tooltip, Data Display page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ChartTooltip/ChartTooltip.tsx
