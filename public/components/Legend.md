# Legend

> Series key for any multi-series chart. One swatch (chart/series-N) + label per series, in fixed slot order. Always present for ≥2 series; labels wear text/secondary, never the series color.

## When to use

**Use it when** a chart has more than one series.

**Try instead:** direct labels on the marks when there is room; nothing for a single-series chart.

## Import

```tsx
import { Legend } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `items` | `LegendItem[]` | yes |  |
| `texture` | `boolean` | no | Show each series' texture in its swatch, to match a textured chart. |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

A list of series names; swatches are decorative and the chart's aria-label carries the data.

## Design notes (from Figma)

Why — Always ship the legend with a multi-series chart. The categorical palette passes its hard contrast gates but carries a documented light-mode warning on a few hues — the legend and direct labels are that warning's mitigation, not decoration.

Hit area — not interactive today: items are 20 high. If a legend toggles series, each item needs a target of at least 24 high, and 48 on touch. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/data-display-legend--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2305-31 (Legend, Data Display page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Legend/Legend.tsx
