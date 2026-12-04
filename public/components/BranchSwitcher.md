# BranchSwitcher

> Steps between versions of an answer, or of an edited prompt: Previous, "2 / 3", Next. Previous is disabled on the first version and Next on the last.

## When to use

**Use it when** a message has two or more versions, after Regenerate or an edit.

**Try instead:** Pagination for pages of records; Tabs for different views.

## Import

```tsx
import { BranchSwitcher } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `index` | `number` | yes | Which version is shown, from 0. |
| `count` | `number` | yes | How many versions there are. Hidden below 2. |
| `onChange` | `(index: number) => void` | yes |  |
| `noun` | `string` | no | What the versions are, for the button names: "answer" → "Previous answer". |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves to Previous and Next |
| Enter / Space | Shows the previous or next version |

The position is announced as "Answer 2 of 3"; Previous is disabled on the first version and Next on the last.

## Design notes (from Figma)

Why — the position is a short count, not dots, so it stays readable at any number of versions, and it is announced as "Answer 2 of 3". The arrows are Ghost Icon Buttons at SM to match Message Actions, which it sits at the start of.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-message-actions--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2921-1276 (Branch Switcher, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/MessageActions/MessageActions.tsx
