# Using anm design system in a project

This guide is for whoever builds a product with the design system, person or AI agent. It ships inside the package (`node_modules/@anm/design-system/dist/docs/USING.md`), so it always matches the installed version. If you are an agent: read all of it before writing UI, and follow it.

## This design system is a work in progress

It is young and changing, and the projects that use it are how it gets tested. Expect:

- Components, props and tokens can change between versions without a deprecation period. After an update, re-read the docs for anything you use.
- Some screens will need something the system doesn't have yet, or a component won't quite fit. That's expected, not a reason to drop the system for that screen.
- The docs may be thin or wrong in places. If the docs and the source disagree, the source wins; log the mismatch.
- **The system will be renamed.** The package name `@anm/design-system` is temporary. Keep it in the two entry files below, so a rename touches three lines, not the whole app.

The job is two things: build the product, and find out where the system falls short. Use the system as it is, report the gaps, and never fork it.

## Install and update

The package is not on npm. It is a tarball built from the design system repo (`npm run pack:local` there), always at the same path. Install it, and install it again for every update, with the explicit path:

```bash
npm install <path to the design system repo>/.pack/design-system.tgz
```

A plain `npm install` keeps whatever copy is in the lockfile and silently skips the update, so always pass the path. Never install it from GitHub or npm, never edit `node_modules`, and never copy its source into the project.

Requirements: React 19, react-dom 19 and Tailwind CSS v4. Load the **Inter** font (Google Fonts or `@fontsource/inter`); the package doesn't bundle it.

## Set up once

**1. CSS.** In the app's main CSS file:

```css
@import 'tailwindcss';
@import '@anm/design-system/theme.css';
```

Import `theme.css` *instead of* `@anm/design-system/styles.css`, not as well. The theme gives the app's own code the token classes and generates the components' classes from the same Tailwind build. (`styles.css` is precompiled CSS, for an app without Tailwind.)

**2. One entry file for components.** Create `src/design-system.ts`:

```ts
// The one place the design system's package name appears in code (it will be renamed).
export * from '@anm/design-system'
```

Import components from this file everywhere (`import { Button, DataTable } from '@/design-system'`, or a relative path), never from the package directly. If you need tokens as data (chart config, canvas), add `export { default as tokens } from '@anm/design-system/tokens.json'` here too.

**3. Theme and density** are attributes on `<html>` or any container:

- `data-theme`: dark is the default; `light` or `high-contrast`.
- `data-density="compact"`: tighter controls, table rows and card padding.

## Docs: read before writing UI

All of these ship in the package, next to this file, and match the installed version:

1. `node_modules/@anm/design-system/dist/docs/llms.txt`: the rules and the list of components with one line on each.
2. `node_modules/@anm/design-system/dist/docs/components/<Name>.md`: before using a component, read its page: import, props, when to use it, what to use instead, keyboard behaviour, design notes.
3. `node_modules/@anm/design-system/dist/docs/llms-full.txt`: every component page in one file, for comparing.

Online, for the latest `main` (which may be ahead of the installed version):

- Storybook, the visual reference: https://aangnm.github.io/anm-design-system/. If you can open a browser, compare your screens with the stories in both themes.
- Source, read-only: https://github.com/aangnm/anm-design-system. Read it to see how a component behaves when the docs don't say. Don't copy code from it.

## Rules

- **Components first.** Before building any UI piece, check whether the system has it (Button, Input, Select, DataTable, Card, Modal, Drawer, Banner, Toast, Tabs, charts, ChatMessage, PromptInput …). Use it as documented. Pass `className` for layout only (width, margin, grid placement), never to restyle it.
- **Blocks are starting points.** The system has whole-screen Blocks (Login, Analytics Dashboard, AI Workspace). Look at them in Storybook before composing a screen from scratch.
- **Token classes only.** No hex colours, no Tailwind palette colours (`bg-gray-100`, `text-white`), no arbitrary values (`p-[13px]`, `bg-[#fafafa]`).
  - Surfaces: `bg-surface-page`, `bg-surface-container`, `bg-surface-container-high`, stacked in that order.
  - Text: `text-text-primary`, `text-text-secondary`. Borders: `border-border-default`.
  - Spacing is px-suffixed: `p-16px`, `gap-8px`, `mt-24px`. Never bare `p-4` or `gap-2`: those are Tailwind's own scale and give a different size.
  - Density-aware sizes: `h-control-sm|md|lg` for controls, `p-container-md` for cards, `p-container-sm` for panels and chart cards.
  - Type by role: `text-body-default`, `text-body-small`, `text-title-large`, `text-headline-medium` … Weight is separate (`font-medium`, `font-semibold`).
  - Radius `rounded-sm|md|lg`, shadows `shadow-sm|md|lg`.
  - If a value you need isn't a token, use the closest token and log it as a gap.
- **Status colour by role:** solid `bg-semantic-<status>` for badges and dots; tinted `bg-semantic-<status>-surface` with `text-semantic-<status>-foreground` for banners; `text-text-<status>` for status text on a neutral surface. Always pair colour with words or an icon.
- **Focus:** never remove outlines. Custom interactive elements use `focus-visible:focus-ring`, never `ring-*`.
- **Motion:** bare `transition-*` is already tuned. Don't add `motion-safe:`; reduced motion is handled globally.
- **Accessibility is not optional:** a label on every input, text alternatives for icons and charts, keyboard access for everything, contrast that holds in all three themes.
- **Copy:** English, en-US numbers and dates (1,284.5 · 12.5% · $128,450 · Wed, May 27, 2026).

## When the system falls short

Don't patch around it silently. Keep `DESIGN-SYSTEM-GAPS.md` at the project root and add an entry each time:

```markdown
## <short title>
- Where: <screen / file>
- Needed: <what you were trying to build>
- Missing or wrong: <component, prop, token, behaviour, or doc>
- Workaround: <what you did here, if anything>
- Severity: blocker / workaround works / cosmetic
```

Keep workarounds small and local: a thin wrapper or a local component built from token classes and existing components, in `src/components/local/`, so they are easy to find and delete once the system catches up. The gaps file goes back into the design system, so be specific.

## After an update or a rename

- **Update:** reinstall from the tarball path (above), then re-read the docs pages of the components you use, run the app's typecheck, and look at every screen in dark and light.
- **Rename:** install the new tarball, remove the old package, and change the name in three places: `package.json`, the `@import` in the main CSS file, and `src/design-system.ts`. Nothing else in the app should mention the package.

## Before you call a screen done

- Built from design system components wherever one exists
- Token classes only: no raw colours, palette colours, bare spacing or arbitrary values
- Works in dark and light (and high contrast for anything with colour meaning), and at phone width
- Keyboard: every action reachable with Tab, Enter and Escape, focus visible
- New gaps logged in `DESIGN-SYSTEM-GAPS.md`
