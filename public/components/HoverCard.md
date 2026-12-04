# HoverCard

> A preview card that opens when a pointer rests on a trigger, or the trigger takes keyboard focus — an account, a person, a linked record, a metric's definition.

## When to use

**Use it when** previewing details about a linked item on hover or focus.

**Try instead:** Tooltip for a short name; Popover for interactive content; a link to the full page.

## Import

```tsx
import { HoverCard } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `trigger` | `ReactNode` | yes | The element that opens the card: a Link, an Avatar, a button. Must be focusable. |
| `children` | `ReactNode` | yes |  |
| `side` | `'bottom' \| 'top'` | no |  |
| `align` | `'start' \| 'center' \| 'end'` | no |  |
| `defaultOpen` | `boolean` | no | Open on mount (stories and screenshots). |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Focusing the trigger opens the card |
| Escape | Closes it |

Opens on focus as well as hover, so keyboard users get the same preview; it holds no controls of its own.

## Design notes (from Figma)

Why — dashboards are dense with references. A Hover Card answers "what is this?" without leaving the page; a Tooltip is for a short label, a Popover for something you act on. Touch screens have no hover, so a Hover Card may only preview what the trigger already leads to — never hold the only copy of information or an action. It opens after 400ms so passing over a table does not flash cards, and closes 150ms after leaving or on Escape.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/feedback-overlays-hover-card--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2835-2810 (Hover Card, Feedback & Overlays page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/HoverCard/HoverCard.tsx
