# Skeleton

> Loading placeholder. Shape: Line (text row), Block (card/media), Circle (avatar). Filled with border/subtle; animate opacity 0.5↔1 in code for shimmer.

## When to use

**Use it when** content is loading and its layout is known, so the page does not jump.

**Try instead:** Spinner for a short wait with unknown layout; Progress for a measurable task.

## Import

```tsx
import { Skeleton } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `shape` | `SkeletonShape` | no |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

aria-hidden; mark the region it fills as busy (aria-busy) while loading.

## Design notes (from Figma)

Why — Three shapes cover every loading case in the library (text row, media block, avatar), rather than a bespoke skeleton per component. Filled with border/subtle so it reads as absent content, not as a disabled control.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/core-skeleton--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2278-44 (Skeleton, Core page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Skeleton/Skeleton.tsx
