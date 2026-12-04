# PageHeader

> Page/section header — title + subtitle on the left, actions (Icon Button + primary Button) on the right, over a bottom hairline. Add a Breadcrumb above for nested pages. Built from Button + Icon Button.

## When to use

**Use it when** the top of a page or section, with its title and main actions.

**Try instead:** Navbar or Topbar for app-level chrome; Card title for a section inside a card.

## Import

```tsx
import { PageHeader } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `title` | `string` | yes |  |
| `subtitle` | `string` | no |  |
| `actions` | `ReactNode` | no |  |

Also accepts every attribute of `HTMLAttributes<HTMLDivElement>` (spread onto the root element).

## Keyboard & accessibility

No keyboard input of its own.

The title is the page's heading; actions keep their own keys.

## Design notes (from Figma)

Why — Exists so page-level chrome is decided once. The action side pairs an Icon Button with a primary Button, which sets the expectation that secondary page actions are icon-only.

Hit area — pointer: the Icon Button (36 × 36) and the Button (36 high). On touch, extend each to 48 × 48 without changing the visual. See Target size on the Accessibility page.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/product-patterns-page-header--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2341-59 (Page Header, Product Patterns page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/PageHeader/PageHeader.tsx
