# ClarifyingQuestion

> The agent stops to ask before it guesses: the question, the context that made it ask, up to four numbered answers and a field for another one. Once answered, it folds to the choice and who made it.

## When to use

**Use it when** an instruction is ambiguous and a wrong guess would waste work, and the likely answers can be listed.

**Try instead:** Suggestions for optional follow-ups that do not block; a plain Chat Message question when the answer is open-ended.

## Import

```tsx
import { ClarifyingQuestion } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `question` | `string` | yes |  |
| `context` | `string` | no | Why the agent is asking: what is ambiguous. |
| `overline` | `string` | no | Above the question. Default "Agent needs an answer". |
| `options` | `ClarifyingOption[]` | yes | Up to four ready-made answers, picked with keys 1–4. |
| `allowOther` | `boolean` | no | Show the field for another answer. Default true. |
| `otherPlaceholder` | `string` | no |  |
| `answer` | `ClarifyingAnswer \| null` | no | Controlled answer. `null` keeps the question open. |
| `defaultAnswer` | `ClarifyingAnswer \| null` | no |  |
| `onAnswer` | `(answer: ClarifyingAnswer) => void` | no |  |
| `onSkip` | `() => void` | no | Shows Skip. |
| `answeredNote` | `string` | no | Under the answer once given: "Answered by Laura Romero · 9:44 AM". |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| ↑ ↓ ← → | Move between answers |
| 1–4 | Pick an answer from anywhere in the card except the text field |
| Enter | In the text field, sends the typed answer |
| Tab | Moves to the text field, Skip and Continue |

Answers are a radio group with one Tab stop. The card is an article named by the question.

## Design notes (from Figma)

Why — an agent that guesses on an ambiguous instruction does the wrong work quickly; asking costs one click when the answers are ready-made. The context line says what is ambiguous, so the person can answer without scrolling back. Answers are keys 1–4 (a radio group in code), Skip is always there so the question never blocks, and Continue is the only Primary. The answered state keeps the record in the thread.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-clarifying-question--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2910-654 (Clarifying Question, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ClarifyingQuestion/ClarifyingQuestion.tsx
