# Avatar

> User/entity representation with initials. Size for context; Status shows presence (Online/Offline).

## When to use

**Use it when** identifying a person or account by initials, with optional presence.

**Try instead:** Badge for a count; Tag for a category.

## Import

```tsx
import { Avatar } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | no | Default 'sm'. |
| `initials` | `string` | no | Initials or short label shown when there's no image. |
| `src` | `string` | no |  |
| `alt` | `string` | no |  |
| `status` | `'none' \| 'online' \| 'offline'` | no |  |
| `className` | `string` | no |  |

## Keyboard & accessibility

No keyboard input of its own.

Initials are text. Presence (Online / Offline) is also given in words to screen readers, not only by the dot.

## Design notes (from Figma)

Why — The status dot carries a 2px surface/page stroke so it reads as cut out of the avatar rather than stuck on top, and scales proportionally with each size.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/core-avatar--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2105-8 (Avatar, Core page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Avatar/Avatar.tsx
