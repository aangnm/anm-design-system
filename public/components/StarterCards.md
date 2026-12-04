# StarterCards

> One way to start a conversation, on an empty chat: an icon, a title and one line saying what the answer will contain. Choosing it sends its prompt. Two to four sit in a grid.

## When to use

**Use it when** a chat is empty and people need to see what the agent does well.

**Try instead:** Suggestions once a conversation is going; Empty State for a page with nothing in it that is not a chat.

## Import

```tsx
import { StarterCards } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `items` | `StarterCard[]` | yes |  |
| `onSelect` | `(prompt: string) => void` | yes |  |
| `aria-label` | `string` | no | Names the group. Default "Ways to start". |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves between cards |
| Enter / Space | Sends that card’s prompt |

A list of buttons named by their title, with the description read after it.

## Design notes (from Figma)

Why — an empty prompt box asks people to guess what the agent can do. Suggestions pills work mid-conversation; on a blank screen a card has room to say what the answer contains, which is what people decide on. Cards in a row stretch to the tallest (even row heights) and stack on phones. Hover lifts to interactive/default with a border/emphasis edge; Focus adds the focus ring.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-starter-cards--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2921-1406 (Starter Card, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/StarterCards/StarterCards.tsx
