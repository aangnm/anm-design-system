# anm design system

Design tokens and React components, with a matching Figma library ([anm Design System](https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System)).

**Work in progress.** The system is young and changing: components, props and tokens can change between versions without a deprecation period, it is not on npm yet, and some screens will need something it doesn't have. If a component is missing, wrong or unclear, build the smallest local workaround from tokens and existing components, and open an issue rather than forking the component.

**What it's for:** building products, whether a designer or engineer works by hand in Figma or in code, or AI agents prototype in either. It includes a dedicated set for analytics dashboards (charts, tables, KPIs, dashboard layouts). Everyone draws on the same components: each Figma component carries a `Why —` note and a Code handoff spec mapping its properties to props, and every state is a Storybook story, so a person or an agent reuses what exists instead of guessing.

**Storybook:** published to GitHub Pages from `main` by `.github/workflows/storybook-pages.yml`.

## Status

Token pipeline is live (color, spacing, radius, type, motion, breakpoints, elevation, opacity, z-index, focus, density). Every component in the Figma file has a code counterpart (Sidebar / Alt and Navbar / Mobile through another component, on purpose), in Storybook for both themes. See [Roadmap](#roadmap).

## Use it in an app

Not on npm yet. `npm run pack:local` builds everything into `.pack/design-system.tgz` (always that path, gitignored); a project installs and updates with `npm install <this repo>/.pack/design-system.tgz`, always with the path, since a plain `npm install` keeps the old copy. Needs React 19, and the Inter font loaded by the app.

The full project guide, for people and agents, is [`src/docs/USING.md`](src/docs/USING.md): setup, rules, how to report gaps, and what to do after an update or a rename. It ships in the package as `dist/docs/USING.md` with `llms.txt` and every component page, so a project always reads the docs for the version it has installed.

- **Without Tailwind:** `import '@anm/design-system/styles.css'` once at the app root. Compiled CSS for every component.
- **With Tailwind v4:** in the app's CSS, `@import 'tailwindcss';` then `@import '@anm/design-system/theme.css';` (instead of `styles.css`). The app's own code gets the token classes (`bg-surface-page`, `p-16px`, `text-body-default` …) and the components' classes come from the same build.
- **Tokens as data:** `@anm/design-system/tokens.json`, every token resolved per mode.

Theme and density are attributes on any ancestor: `data-theme="light|high-contrast"` (dark is the default), `data-density="compact"`.

## Quality checks

Every pull request runs `.github/workflows/ci.yml`: typecheck, token validation plus a check that `src/tokens/*` matches what the transform makes from `tokens/`, the token lint (no raw Tailwind classes that bypass tokens), the library build, **every Storybook story as a test with an axe accessibility check, in each of the three themes** (`npm test`: dark, light and high contrast, so colour contrast is checked in all of them), and the Storybook build. Visual regression runs through Chromatic once `CHROMATIC_PROJECT_TOKEN` is set as a repository secret.

## Docs for people and agents

Storybook opens on **Start here** (the short rules) and **Foundations** (color, type, spacing and density, radius and elevation, motion — generated from the tokens, each colour token with the components that use it). Every component's docs page starts with its import line, says **when to use it** and what to try instead, offers **Copy page**, **Copy prompt** and **View as Markdown**, has a **Keyboard & accessibility** table, and carries its Figma design notes.

`npm run docs:build` (`scripts/build-docs.mjs`, also run before every Storybook build) generates the data behind this: `src/docs/component-api.json` (props read from each component's TypeScript), `src/docs/token-usage.json`, one Markdown page per component in `public/components/`, `public/llms.txt`, which links them, and `public/llms-full.txt`, which inlines them all. Keyboard tables come from `src/docs/keyboard.json` (hand-kept: change an entry when a component's keys change). The hosted Storybook serves them at `/components/<Name>.md`, `/llms.txt` and `/llms-full.txt`. The content is plain Markdown and JSON, so it moves unchanged to a future docs site.

## Figma scripts

`scripts/figma/` holds `use_figma` scripts, each run by pasting its contents into one call from a Claude Code session with Figma access:

- Token push: `npm run tokens:figma` writes `build/figma/1-primitives.js`, `2-variables-1.js` and `3-styles.js` (write; dry run by default). See below.
- `pull-notes.js` (read-only) → `src/docs/figma-notes.json`, the design notes shown in Storybook and `llms.txt`.
- `lint-variants.js` (read-only): component property names and values against the agreed vocabulary.
- `refresh-color-labels.js` and `refresh-contrast.js` (write): regenerate the Color page labels and the Accessibility page ratios from live variables.

## Stack

- React 19 + TypeScript, built with Vite (library mode) + `vite-plugin-dts`
- Tailwind CSS v4 (CSS-first `@theme`, no `tailwind.config.js`)
- [class-variance-authority](https://cva.style/) for variant APIs, [Radix Slot](https://www.radix-ui.com/primitives/docs/utilities/slot) for `asChild`
- [Storybook](https://storybook.js.org/) for visual QA and as the human-facing doc site
- [Changesets](https://github.com/changesets/changesets) for versioning

## Getting started

```bash
npm install
npm run dev        # Storybook at localhost:6006
npm run build       # library build -> dist/
npm run typecheck
```

## How tokens flow: repo → code and Figma

The repo is the source of truth for tokens, the way a design system team works: a token change is a pull request, reviewed and versioned like code. Figma is where design is explored; its variables and styles are pushed from the repo, so the library always matches what shipped.

### 1. Edit `tokens/` (W3C DTCG)

Every token is W3C Design Tokens (DTCG 2025.10) JSON: one file per Figma collection per mode, listed in [`tokens/manifest.json`](tokens/manifest.json), plus text styles and shadows under `tokens/styles/`. Semantic tokens alias primitives (`"{color.charcoal.900}"`), the same structure the Figma variables have.

### 2. Validate and generate

```bash
npm run tokens
```

Pure Node, deterministic. `scripts/tokens/format.mjs` validates every file (types, values, aliases, loops, Figma scopes) and rewrites them in canonical one-token-per-line layout so diffs stay readable. `scripts/tokens/transform.mjs` then writes:

- `src/tokens/tokens.css` — raw CSS custom properties. Colors are theme-aware (`:root` = dark, `[data-theme="light"]` and `[data-theme="high-contrast"]` override; high contrast also widens borders and the focus ring). Density is too, on its own axis (`:root` = comfortable, `[data-density="compact"]` overrides control heights, table padding and container padding). Everything else (radius, spacing, motion, breakpoints) is a single constant.
- `src/tokens/theme.css` — the Tailwind v4 `@theme` block that turns those tokens into real utility classes (`bg-surface-page`, `rounded-md`, `p-16px`, `text-body-default`, …).
- `src/tokens/index.ts` — the same tokens as typed TS constants (`color.text.primary`, `radius.md`, …), for the cases a Tailwind class isn't the right tool (canvas/chart colors, inline styles).
- `src/tokens/tokens.json` — every token resolved per mode, which the Foundations pages and the docs build read.

**Shadows override Tailwind's.** The elevation styles become Tailwind's `--shadow-*` namespace on purpose — `shadow-lg` means the same concept in both systems (unlike spacing, where the two scales mean different things).

**`src/tokens/*` is generated — never hand-edit it.** Fix the value in `tokens/`, or fix the transform if it is a mapping bug.

A gotcha the transform works around: `radius/*`, `spacing/*` and `breakpoint/*` collide with Tailwind v4's own theme namespaces, so they are defined **once**, directly in `theme.css`. Defining them in both files creates a self-referencing CSS variable that silently resolves to nothing.

### 3. Review

Open a pull request. CI runs `npm run tokens:check` (fails on an invalid token, a file out of layout, or `src/tokens/*` that does not match) and the token lint. Review the token diff and the visual diff.

### 4. Push to Figma

```bash
npm run tokens:figma
```

Writes three `use_figma` scripts to `build/figma/` (primitives, variables, styles). Paste each, in order, into one call from a Claude Code session with Figma access. Each runs as a **dry run** first and returns the changes it would make; set `DRY_RUN = false` to apply. It creates or updates collections, modes, variables, aliases, descriptions, scopes, code syntax, text styles and effect styles, then re-checks itself. Variables that exist only in Figma are reported, never deleted. Figma's Variables REST API is Enterprise-only and this team is on Pro, which is why this goes through the plugin rather than a webhook.

### Components don't auto-sync — that's intentional

Figma can't reliably generate production React from a component; component code stays hand-built to spec. Code Connect would show the real snippet in Dev Mode, but it needs an Organization or Enterprise plan and this team is on Pro, so it is not used.

Instead, each component page in Figma carries a **Code handoff** spec (a Figma Spec block beside the frames): the React export and source file for every component, how each Figma property maps to a prop, the page's build rules, and the components that have no code yet. When a component's API changes, update its page's spec in the same change.

The history of the Figma file itself is in [`docs/figma-changelog.md`](docs/figma-changelog.md); add an entry there whenever a Figma change ships.

**Variant-name lint.** [`scripts/figma/lint-variants.js`](scripts/figma/lint-variants.js) checks every component property name and value against the agreed vocabulary; run it before a changelog entry that adds or changes a component (see Figma scripts above).

## Repo structure

```
docs/figma-changelog.md      history of the Figma file
tokens/                      W3C DTCG token source (manifest.json lists the files)
scripts/tokens/              validate + format, transform, Figma push
scripts/lint-tokens.mjs      fails on raw Tailwind classes that bypass tokens
src/tokens/                  generated — do not hand-edit
src/components/<Name>/
  <Name>.tsx                 the component
  <Name>.stories.tsx         Storybook states, mirrors the Figma variant grid
  index.ts
src/lib/utils.ts             cn() (clsx + tailwind-merge)
src/theme.css                the theme: tokens, utilities, motion (published as theme.css)
src/styles.css               library CSS entry: Tailwind + theme.css (published as styles.css)
src/index.ts                 package barrel export
```

## Component checklist

When porting a component from Figma:

1. Match the Figma variant axes to a real API — `State=Hover/Focus/Disabled` usually become CSS pseudo-classes (`:hover`, `:focus-visible`, `:disabled`), not props; `State=Loading` (no native equivalent) becomes a real prop.
2. Build with Tailwind utilities from the generated token classes only — no raw hex, no magic numbers. **For spacing specifically, use the `Npx`-suffixed classes** (`px-16px`, `gap-8px`, `py-6px`) for any value that has to match a real Figma spacing token — bare `p-4`/`gap-2`/etc. are a *different*, unrelated Tailwind scale (see the note in `scripts/transform-tokens.mjs`). Radius (`rounded-md`), breakpoints, and font sizes (`text-sm`) don't have this problem — use them bare.
3. For a custom control that isn't backed by a real `<input>` visually (Checkbox, Radio, Switch), the pattern is: a visually-hidden native input with the `peer` class, then the visible box/knob/icon elements as its **direct siblings** (not nested inside each other) using `peer-checked:`/`peer-disabled:`/etc. — Tailwind's `peer-*` only reaches true siblings, not a sibling's descendants.
4. Write a `.stories.tsx` that reproduces the same grid the Figma component page shows, so a visual diff against Figma is a straight comparison.
5. Add or update the component's row in its page's Code handoff spec in Figma.
6. `npm run changeset` to record what shipped.

## Roadmap

**The roadmap lives in Figma, not here** — the [Roadmap page](https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2357-2) (node `2357:2`, right after About & Guidelines) is the canonical list of open work, grouped Now / Next / Later / Accepted. Design and code both draw from it, and it is kept current as work ships.

This section used to duplicate that list and drifted badly out of date, so it no longer tries. What follows is only the **code-side** state, which the Figma page does not track.

### Ported to code

- [x] Token pipeline (color, spacing, radius, type, motion, breakpoints, elevation, opacity, z-index, density)
- [x] Core: Button, Input, Select, Search, Checkbox, Radio, Switch, Tag, Badge, Avatar, Tooltip, Form Field, Divider, Textarea, Segmented Control, Skeleton, Spinner, Icon Button, Slider, Stepper, Multi-select, Date Picker, File Upload, Link, Combobox, Accordion, Radio Group, Rating
- [x] Core, touch input: Choice Tile, List Row, Counter, Count Row, PIN Field
- [x] Navigation: Tabs, Breadcrumb, Pagination, Menu Item, Menu, Dropdown Menu, Navbar, Sidebar, Date Indicator, Topbar, App Bar, Action Bar
- [x] Data Display: Card, Stat, List, Table, Bar Chart, Sparkline (each with Empty/Loading/Error states), Legend, Chart Tooltip, Line Chart, Area Chart, Stacked Bar Chart, Donut Chart, Detailed Line Chart, Small Multiples, chart textures (`texture` on Stacked Bar, Donut and Legend)
- [x] Feedback & Overlays: Banner, Progress, Toast, Popover, Modal, Drawer, Bottom Sheet
- [x] Product Patterns: Metric Card, Content Panel, Page Header, Benchmark Table, Table Toolbar, Empty State, Timeline
- [x] Templates (Storybook only, not exported): Dashboard, Settings, Records (List + Detail), Dashboard · Top navbar

### Designed in Figma, not yet in code

Nothing. As of Figma v0.96 every component has a code counterpart, mapped in each page's Code handoff spec in Figma. The two below are covered by another component on purpose.

### Not ported, on purpose

- **Sidebar / Alt** — a layout rearrangement (profile on top, brand bar at the bottom) rather than a distinct component. Reachable today by passing different `brand`/`footer` slots to `Sidebar`.
- **Navbar / Mobile** — the responsive form of Navbar. Best added as a real responsive behaviour on `Navbar` once breakpoint usage is settled, rather than as a second component that callers must swap manually.

## License

MIT. See [LICENSE](LICENSE).
