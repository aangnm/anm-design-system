# Sources

> Where an answer came from: a folded list under the answer ("4 sources"), with Citation as the numbered marker inside the text.

## When to use

**Use it when** an answer is drawn from documents, pages or records the reader may want to open.

**Try instead:** Citation for a marker on one sentence; List for an ordinary set of links.

## Import

```tsx
import { Sources } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `sources` | `Source[]` | yes |  |
| `defaultOpen` | `boolean` | no |  |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Enter / Space | Opens or folds the list |
| Tab | Moves through the source links |

A disclosure button over an ordered list of links; Citation markers link to the same entries.

## Design notes (from Figma)

Why — an agent's claim is only as good as what it read, so every factual sentence can point to its source and every source is one click away. Folded by default: most readers trust the answer, some want to verify it, and the count alone says evidence exists. Your own documents and web pages get different icons, since "from your data" and "from the web" carry different weight.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-sources--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2840-1734 (Sources, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Sources/Sources.tsx
