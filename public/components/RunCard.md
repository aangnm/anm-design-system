# RunCard

> An agent run while it happens and after: the task, its status in words, each step with its own status and timing, and the one action that fits the moment (Stop while running, Retry after a failure).

## When to use

**Use it when** an agent runs a multi-step task that takes long enough to watch, stop or retry.

**Try instead:** Tool Call for a single action inside a reply; Progress for one long operation without steps.

## Import

```tsx
import { RunCard } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `title` | `string` | yes | The task: "Build the May sales report". |
| `overline` | `string` | no | Which agent and run: "Sales agent · Run 482". |
| `status` | `RunStatus` | yes |  |
| `steps` | `RunStep[]` | yes |  |
| `summary` | `string` | no | The line under the title. Defaults to "Step 3 of 5" while running and "5 steps" when done. |
| `meta` | `ReactNode` | no | Left of the footer: "Started 9:42 AM". |
| `onStop` | `() => void` | no | Shows Stop while running. |
| `onRetry` | `() => void` | no | Shows Retry after an error. |
| `action` | `ReactNode` | no | Your own footer action, e.g. an Open report button when done. |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves to Stop, Retry or your action |

An article named by the task, aria-busy while running; the step summary is a live region and each step's status is a hidden word.

## Design notes (from Figma)

Why — a long agent task must stay legible and interruptible. The plan is shown up front, pending steps dimmed rather than hidden, so the person sees what will happen before it does. Stop is always one click away while running and is a Secondary, never hidden in a menu. A failed step says what happened and that nothing was changed, so retrying is a safe choice. Status is a Tag with words, not a colour alone.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-run-card--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2907-650 (Run Card, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/RunCard/RunCard.tsx
