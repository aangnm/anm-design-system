# Toast

> Transient, auto-dismissing notification (corner/bottom).

## When to use

**Use it when** briefly confirming something that happened, without interrupting.

**Try instead:** Banner for a message that must stay; Modal for one that needs a decision.

## Import

```tsx
import { Toast } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `color` | `ToastColor` | no | Maps to Figma's "Color" variant. |
| `title` | `string` | yes |  |
| `description` | `string` | yes |  |
| `onDismiss` | `() => void` | no |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves to the action and close button |

role="status", announced politely; it does not take focus. The close button is named "Close".

## Design notes (from Figma)

Why — Keeps a neutral surface with a coloured icon, deliberately unlike Banner's tinted background. A toast overlays arbitrary content, so a neutral surface stays legible wherever it lands and the icon carries the meaning.

Hit area — pointer: the close icon (16px visual) has a 24 × 24 target (marked Hit area). On touch, extend the hit area to 48 × 48 px (hit/touch) without changing the visual. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/feedback-overlays-toast--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2196-41 (Toast, Feedback & Overlays page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Toast/Toast.tsx
