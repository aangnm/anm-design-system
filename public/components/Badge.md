# Badge

> Small count or status indicator (e.g. notification counts), in solid semantic colors.

## When to use

**Use it when** showing a small count or status on another element, such as unread items on a nav item.

**Try instead:** Tag for a readable category or status label; Avatar status for presence.

## Import

```tsx
import { Badge } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `color` | `'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | no | Default 'neutral'. |
| `children` | `ReactNode` | yes |  |
| `className` | `string` | no |  |

## Keyboard & accessibility

No keyboard input of its own.

A count or status as text in a solid colour; give the element it sits on a name that includes the count when the count matters.

## Design notes (from Figma)

Why — Text on the coloured variants is a literal primitive, not a semantic token: white on Success, Error and Info, near-black (charcoal/950) on Warning. The fills are ramp steps (semantic/*: green 700, red 600, blue 600, orange 600; one step darker in High contrast), chosen so the white label clears 4.9:1 or better in every theme. Warning is the exception to white because orange 600 is too light for it (3.7:1); near-black clears 5.4:1.

Label — a text property (the count). A Badge nested inside another component, as in Choice Tile's Done state, is set from its own instance panel.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/core-badge--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2104-23 (Badge, Core page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Badge/Badge.tsx
