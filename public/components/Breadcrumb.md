# Breadcrumb

> Shows location in the hierarchy and enables upward navigation.

## When to use

**Use it when** a page sits deep in a hierarchy and people need to go up.

**Try instead:** Tabs for peer views; a back link for a single level.

## Import

```tsx
import { Breadcrumb } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `items` | `BreadcrumbItem[]` | yes |  |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves through the links |

A nav landmark named Breadcrumb over an ordered list; the current page has aria-current="page".

## Design notes (from Figma)

Why — Data-driven rather than slot-based: 'the last item is the current page, and is not a link' is the component's entire behaviour, so it owns the list instead of the caller.

Hit area — pointer: each link has a 24px-high target (marked Hit area); the current page is not a link. On touch, extend the hit area to 48 × 48 px (hit/touch) without changing the visual. See Target size on the Accessibility page.

Depth — 2, 3, 4 or 5 items (3 is the original). Pick the variant that matches the hierarchy; the labels are overridden on the instance. The last item is always the current page and is not a link, so every variant carries one Hit area frame per link and none on the last item. In a longer trail (5) the first item is the root; on a narrow screen show Depth 2 and let the parent label stand for the rest.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/navigation-breadcrumb--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2636-601 (Breadcrumb, Navigation page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/Breadcrumb/Breadcrumb.tsx
