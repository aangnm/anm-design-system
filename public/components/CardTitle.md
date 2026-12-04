# CardTitle

> Generic surface for grouping related content.

## When to use

**Use it when** grouping related content on one surface, such as a chart with its title.

**Try instead:** Content Panel for a titled panel with controls; Metric Card for a KPI; List for rows.

## Import

```tsx
import { CardTitle } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Keyboard & accessibility

No keyboard input of its own.

The card's heading; choose the level that fits the page.

## Design notes (from Figma)

Why — Empty, Loading and Error are states of the same surface rather than separate components, so a caller swaps one property instead of conditionally rendering three things. Every non-Default variant is padded to the Default's height on purpose: without that, swapping a populated card for its Empty state collapsed the container and the whole layout jumped.

Hit area — not interactive. If a whole card becomes a link or button, the card itself is the target. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/data-display-card--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2220-29 (Card, Data Display page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Card/Card.tsx
