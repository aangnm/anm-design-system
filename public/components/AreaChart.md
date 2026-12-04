# AreaChart

> Area chart — magnitude/volume over time. Fills at ~18% opacity with a 2px line on top (chart/series-N). Best for 1–2 non-overlapping series or a stacked total; for 3+ crossing series use Line Chart.

## When to use

**Use it when** showing volume over time for one or two series.

**Try instead:** Line Chart for three or more crossing series; Stacked Bar Chart for parts of a total by period.

## Import

```tsx
import { AreaChart } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `series` | `AreaChartSeries[]` | yes |  |
| `categories` | `string[]` | yes |  |
| `width` | `number` | no | Fixed plot width in px. Leave it out and the chart fills its container. |
| `height` | `number` | no | Plot height in px. |
| `formatValue` | `(value: number) => string` | no | Formats y-axis labels and tooltip values; defaults to one decimal (`0.9`). |
| `tooltip` | `boolean` | no | Hover readout with a crosshair and Chart Tooltip (default on). |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

role="img" with an aria-label from describeChart (series, range, latest values). Hover or tap shows the Chart Tooltip; it adds detail, never the only copy of a value.

## Design notes (from Figma)

Why — The area fill is bound to opacity/chart-fill rather than a hardcoded value, so the whole chart family shifts together if that reading changes. Best for one or two series — stacked areas hide the series behind them.

Hit area — not interactive (a labelled image). Point targets, if added, need at least 24 × 24. See Target size on the Accessibility page.

Hover — in code, hovering (or tapping on touch) shows a Chart Tooltip with the exact values; a crosshair snaps to the nearest point on lines and areas, and the hovered column is tinted on bars. Turn it off with tooltip={false}. Chart Tooltip on this page is the readout.

State=Hover shows that readout, so the Figma variant and the code can be compared directly.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/data-display-area-chart--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2916-2003 (Area Chart, Data Display page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/AreaChart/AreaChart.tsx
