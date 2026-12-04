# PromptInput

> Where a person writes to an agent: a text area that grows with the message, a send button, and a toolbar for attachments and the Model Selector.

## When to use

**Use it when** a person writes a message or instruction to an agent.

**Try instead:** Textarea for ordinary multi-line form input; Search for filtering or finding.

## Import

```tsx
import { PromptInput } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `value` | `string` | yes |  |
| `onChange` | `(value: string) => void` | yes |  |
| `onSubmit` | `(value: string) => void` | yes |  |
| `status` | `'idle' \| 'streaming'` | no | `streaming` turns Send into Stop. |
| `onStop` | `() => void` | no |  |
| `toolbar` | `ReactNode` | no | Controls at the bottom left: attach, Model Selector. |
| `attachments` | `ReactNode` | no | Attachment Chips above the text, before sending (v1.11). |
| `hint` | `ReactNode` | no | One quiet line under the box. |
| `maxRows` | `number` | no | Rows before the field scrolls (default 8). |
| `className` | `string` | no |  |

Also accepts every attribute of `Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onSubmit' | 'onChange' | 'value'>` (spread onto the root element).

## Keyboard & accessibility

| Key | Does |
|---|---|
| Enter | Sends the message |
| Shift+Enter | New line |
| Tab | Moves to the toolbar and Send |

A labelled textarea; Send is disabled until there is text, and Stop replaces it while the agent answers. Attachment Chips sit in a group named "Attachments" above the text.

## Design notes (from Figma)

Why — prompts range from three words to a pasted brief, so the field starts at one line and grows to eight before it scrolls. Enter sends, Shift+Enter adds a line. Send is the one Primary control and stays disabled while the field is empty; while the agent answers it becomes Stop in the same place, so stopping never needs a hunt. One focus ring for the whole box, like Input Group.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-prompt-input--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2839-1677 (Prompt Input, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/PromptInput/PromptInput.tsx
