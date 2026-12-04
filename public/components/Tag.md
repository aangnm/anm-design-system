# Tag

> Compact category or status label. Set Color by semantic meaning; enable Dismissible for removable filter chips.

## When to use

**Use it when** labelling an item with a category or status, or showing an active filter as a removable chip.

**Try instead:** Badge for a count or a dot; Button for an action; Toggle Group for a filter people switch on and off.

## Import

```tsx
import { Tag } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `color` | `'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | no | Default 'neutral'. |
| `children` | `ReactNode` | yes |  |
| `className` | `string` | no |  |
| `dismissible` | `boolean` | no | Shows a close icon — maps to Figma's "Dismissible" boolean prop. |
| `onDismiss` | `ButtonHTMLAttributes<HTMLButtonElement>['onClick']` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Enter / Space | Removes a dismissible tag |

Text in a tint; the remove button is named "Remove <label>" when the label is plain text.

## Design notes (from Figma)

Why — Dismissible is a set-level boolean driving the close icon's visibility, tinted to each colour's own text token — so a removable chip keeps its semantic colour instead of needing a parallel set of variants.

Hit area — pointer: when Dismissible, the close icon (12px visual) has a 24 × 24 target (marked Hit area). On touch, extend the hit area to 48 × 48 px (hit/touch) without changing the visual. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/core-tag--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2104-12 (Tag, Core page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Tag/Tag.tsx
