# ActionBar

> Pinned bottom bar for a phone screen: an optional summary line, one Primary Button LG and an optional Secondary. Properties: Summary (text), Show summary, Show secondary. Bottom padding of 32 clears the home indicator.

## When to use

**Use it when** a phone screen has one main action that must stay in reach.

**Try instead:** a Button at the end of the content on wider screens; Page Header actions on desktop.

## Import

```tsx
import { ActionBar } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `summary` | `ReactNode` | no | Figma's "Summary" + "Show summary". |
| `primaryLabel` | `string` | yes |  |
| `onPrimary` | `() => void` | no |  |
| `primaryDisabled` | `boolean` | no |  |
| `secondaryLabel` | `string` | no | Figma's "Show secondary". |
| `onSecondary` | `() => void` | no |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves through its buttons |

Holds ordinary Buttons; the summary line is plain text, so it is read in order before them.

## Design notes (from Figma)

Why — A screen that ends in one decision (Continue, Complete sign-up) keeps that action in the thumb zone and visible while the content scrolls. One Primary per view still holds: the second action is a Secondary Button, never a second Primary. The summary line carries the running tally (2 filters · 26 results) so the user knows what they are about to confirm without scrolling.

Contrast — summary text/secondary on surface/container 7.2:1 Light / 6.2 Dark; the top hairline is a container edge (border/subtle).

Hit area — both buttons are LG (48) and full width.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/navigation-action-bar--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2630-2891 (Action Bar, Navigation page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ActionBar/ActionBar.tsx
