# Tooltip

> Brief helper text on hover/focus. Keep to a short phrase; never place essential-only info here.

## When to use

**Use it when** a control needs a short name or hint on hover and focus, such as an Icon Button.

**Try instead:** Hover Card for a richer preview; Popover for interactive content; visible text for anything people must read.

## Import

```tsx
import { Tooltip } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `children` | `ReactNode` | yes |  |
| `className` | `string` | no |  |

## Keyboard & accessibility

No keyboard input of its own.

The bubble only. Attach it to a control that also has the same name, so nothing is hover-only.

## Design notes (from Figma)

Why — Ported as exactly what it is: a static body and arrow. It has no trigger, anchoring or collision logic. Viewport-aware placement is deliberate future work — do not assume this component positions itself.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/core-tooltip--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2106-4 (Tooltip, Core page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Tooltip/Tooltip.tsx
