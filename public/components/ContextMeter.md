# ContextMeter

> How much of the model’s context window a conversation has used: a small ring and the percentage, for the foot of Prompt Input or a chat header. The exact token counts are in its tooltip.

## When to use

**Use it when** a conversation can grow long enough to fill the model's context window.

**Try instead:** Progress for a task's completion; Stat for a usage figure on a dashboard.

## Import

```tsx
import { ContextMeter } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `used` | `number` | yes | Tokens used so far. |
| `limit` | `number` | yes | The model's context window, in tokens. |
| `showLabel` | `boolean` | no | Show "38% of context" next to the ring. Default true. |

Also accepts every attribute of `Omit<HTMLAttributes<HTMLDivElement>, 'children'>` (spread onto the root element).

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Focuses the meter and shows the token counts |
| Escape | Hides the counts |

role="meter" with aria-valuetext in words ("38% of context used"); the level is in the words and the arc, not only the colour.

## Design notes (from Figma)

Why — people lose earlier messages without warning when a context window fills; this makes the limit visible before it bites. Three levels, not a gradient: Normal stays quiet, High (from 80%) turns warning so there is time to start fresh, Full (from 95%) turns error. The level is in the words and the arc length, not only the colour, and the label can hide where space is tight; the tooltip and accessible name keep the number.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-context-meter--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2909-620 (Context Meter, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ContextMeter/ContextMeter.tsx
