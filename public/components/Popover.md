# Popover

> Contextual floating panel anchored to a trigger.

## When to use

**Use it when** showing contextual content or a small form anchored to a trigger.

**Try instead:** Tooltip for a short hint; Hover Card for a preview; Modal for blocking tasks.

## Import

```tsx
import { Popover } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `title` | `string` | yes |  |
| `children` | `ReactNode` | yes |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

The panel itself; the trigger that opens it owns the keys and must return focus when it closes.

## Design notes (from Figma)

Why — Static, like Tooltip: body only, no arrow, no anchoring or collision logic. Real placement is code's responsibility and deliberate future work.

Hit area — not interactive itself. Any action placed inside it follows the Button and Link rules: at least 24 × 24 on pointer, 48 × 48 on touch. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/feedback-overlays-popover--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2134-18 (Popover, Feedback & Overlays page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Popover/Popover.tsx
