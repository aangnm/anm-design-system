# ButtonGroup

> Related Buttons and Icon Buttons joined into one control — Previous / Today / Next, a split Export button, zoom out / in.

## When to use

**Use it when** related actions belong together as one control: Previous / Today / Next, a split button, zoom in / out.

**Try instead:** Segmented Control for choosing one view; Toggle Group for options that stay on.

## Import

```tsx
import { ButtonGroup } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `aria-label` | `string` | yes | What the buttons have in common, read before them. |
| `orientation` | `'horizontal' \| 'vertical'` | no |  |
| `size` | `'sm' \| 'md'` | no | Corner radius of the outer ends: match the Button size (SM uses sm, MD and LG use md). |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves through each button |

role="group"; give it an aria-label when the buttons alone do not say what they control.

## Design notes (from Figma)

Why — buttons that act on the same thing should read as one object. The group squares the inner corners and overlaps the 1px borders so the seam is one line. Use Secondary buttons: a Primary in a group competes with the page's one Primary. In code every group needs an aria-label so a screen reader announces what the buttons share.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/core-button-group--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2833-2653 (Button Group, Core page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ButtonGroup/ButtonGroup.tsx
