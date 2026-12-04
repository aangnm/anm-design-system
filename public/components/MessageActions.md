# MessageActions

> The quiet row under an assistant answer: Copy, Regenerate, Good answer and Bad answer, with a Branch Switcher first when the answer has more than one version. In code it goes in Chat Message's actions slot, which shows it only once the answer has settled.

## When to use

**Use it when** an answer can be copied, regenerated or rated.

**Try instead:** Button for one primary next step after an answer; Suggestions for follow-up questions.

## Import

```tsx
import { MessageActions } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `copyText` | `string` | no | Text Copy puts on the clipboard. Omit to hide Copy. |
| `onCopy` | `() => void` | no | Called after a successful copy. |
| `onRegenerate` | `() => void` | no | Shows Regenerate. |
| `feedback` | `MessageFeedback` | no | Controlled rating. Leave unset to let the row track it. |
| `defaultFeedback` | `MessageFeedback` | no |  |
| `onFeedback` | `(value: MessageFeedback) => void` | no | Shows Good answer / Bad answer; called with the new value (null when cleared). |
| `branch` | `ReactNode` | no | A Branch Switcher, shown first in the row. |
| `children` | `ReactNode` | no | More actions after the built-in ones. |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves through Copy, Regenerate, Good answer and Bad answer |
| Enter / Space | Runs the action or toggles the rating |

A group named "Answer actions". The ratings are toggle buttons (aria-pressed) that fill their icon when chosen; Copy announces "Copied to the clipboard".

## Design notes (from Figma)

Why — Ghost Icon Buttons at SM so the row never competes with the answer. The two ratings are toggles that fill their icon when chosen, so the state is shape as well as colour (Feedback Good / Bad). Copy confirms in place (the icon turns to a check and "Copied" is announced) rather than with a Toast, because the person is already looking at the button. Regenerate keeps the earlier answer; the Branch Switcher steps between versions, so nothing is lost.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-message-actions--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2921-1355 (Message Actions, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/MessageActions/MessageActions.tsx
