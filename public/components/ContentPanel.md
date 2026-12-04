# ContentPanel

> Titled surface that frames a graph, table, or content block: header (title + optional controls) over a content area. The graph/table sits inside borderless; the panel owns the card chrome. Primary dashboard container for the product.

## When to use

**Use it when** framing a chart, table or block with a title and controls.

**Try instead:** Card for a simple surface; Metric Card for a KPI.

## Import

```tsx
import { ContentPanel } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `title` | `string` | yes |  |
| `controls` | `ReactNode` | no |  |
| `children` | `ReactNode` | yes |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

A titled surface; its controls keep their own keys.

## Design notes (from Figma)

Why — The nested chart instance is overridden to be borderless rather than rebuilt without a border. Keeping it a real instance means chart fixes still propagate here.

Hit area — pointer: the Segmented Control segments (32 high). On touch, extend each to 48 high without changing the visual. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/product-patterns-content-panel--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2340-17 (Content Panel, Product Patterns page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ContentPanel/ContentPanel.tsx
