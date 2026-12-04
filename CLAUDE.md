# Working in this repo

`@anm/design-system` (the **anm design system**) — React 19 + TypeScript component library and design-token pipeline, with a Figma library kept in step with it.

## Start here

**This repo is the source of truth for tokens; Figma is where design is explored.** Token values live in `tokens/` (W3C DTCG) and are changed by pull request, like code. Figma variables and styles are *pushed* from here, so the library always matches what shipped. Exploring a change in Figma is fine and expected, but it becomes real only when it lands in `tokens/` through review. Component specs and design rationale still live in Figma (see below).

**File:** anm Design System — [open](https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System) — fileKey `OSexn3GQ7oIOo7X2sGVlSb`

**The canonical list of open work is the Roadmap page in Figma** (node `2357:2`, second page, right after About & Guidelines). It carries Now / Next / Later / Accepted, and each item says what it needs. Read it before planning work. It supersedes any task list in this repo.

Two other Figma pages orient you fast:
- **About & Guidelines** (`2081:2`) — purpose, file organisation, conventions, the **Decisions that apply everywhere** card. The file's changelog (v0.1 onward) lives in this repo at `docs/figma-changelog.md`, not in Figma.
- **Elevation** (`2081:3`) — the depth page: shadows, plus the `z-index` stacking contract and `opacity` tokens.

**Design rationale lives in the Figma file, not in this repo.** Every component's description carries a `Why —` note explaining the decision behind it; the rules that belong to no single component are on the Decisions card above. **Read a component's description before changing it** — several treatments that look like inconsistencies are deliberate and say so (Switch's raw knob colour, Badge's literal white label, Toast's neutral surface against Banner's tinted one).

## The token pipeline

`tokens/` holds every token as W3C DTCG JSON (2025.10): one file per Figma collection per mode, listed in `tokens/manifest.json`, plus text and effect styles under `tokens/styles/`. Values are aliases (`"{color.charcoal.900}"`) wherever the Figma variable is an alias. Descriptions and Figma scopes live in a collection's first mode file only.

Changing a token:

1. **Edit** the JSON in `tokens/` on a branch.
2. **`npm run tokens`** validates every file (types, values, aliases, loops, scopes), rewrites them in canonical one-token-per-line layout, and regenerates `src/tokens/{tokens.css,theme.css,index.ts,tokens.json}`. Pure Node, deterministic.
3. **Open a PR.** CI runs `npm run tokens:check` and fails if anything is invalid or `src/tokens/*` does not match. Review the token diff and Storybook (Chromatic) like any change.
4. **After merge, push to Figma:** `npm run tokens:figma` writes three scripts to `build/figma/` (primitives, variables, styles). Paste each, in order, as `use_figma` code (plugin server, `skillNames: 'figma-use'`). Each starts with `DRY_RUN = true` and returns the list of changes; flip it to `false` to apply. It creates or updates collections, modes, variables, values, aliases, descriptions, scopes, code syntax, text styles and effect styles, and re-verifies itself (`remaining` must be empty). It **reports but never deletes** variables or modes that exist only in Figma.

Unit differences the push handles: opacity is a fraction in the repo and percent in Figma (×100); font weight is a number in the repo and a style name in Figma (600 → "Semi Bold"); Figma returns descriptions HTML-escaped (`&lt;`, `&#39;`), so the push compares them unescaped. Each generated script must stay under `use_figma`'s 50,000-character limit.

`src/tokens/*` is **generated — never hand-edit it.** Figma's Variables REST API is Enterprise-only and this team is on Pro, so the Figma push goes through the MCP plugin, not a webhook.

**Token lint.** `npm run lint:tokens` (also in CI) fails on classes that bypass the tokens: raw type sizes (`text-sm`), bare Tailwind spacing (`p-4`), palette colours (`bg-red-500`, `text-white`), arbitrary colours (`[#hex]`) and `ring-*`. A deliberate exception takes `// lint-tokens-ignore: <rule> — <why>` on the line before (or `-start` / `-end` around a block); the reason is required.

Components do **not** auto-sync. Figma cannot generate production React reliably, so component code is hand-built to spec. Code Connect is not used (it needs an Organization plan); each component page in Figma has a **Code handoff** spec instead, listing the React export, source file and property-to-prop mapping. Update it when a component API changes.

## Traps that cost real time

**Node version.** The `node` on PATH is Anaconda's v20.12.2, below the floor for Vite 8 / rolldown. Symptom: `npm install` silently skips the native binding and `vite build` fails with "Cannot find native binding" — while `tsc` passes clean, so a green typecheck proves nothing. `.nvmrc` pins 22.20.0; prefix commands with `PATH="$HOME/.nvm/versions/node/v22.20.0/bin:$PATH"` or `nvm use`. `.claude/launch.json` already carries its own `env.PATH` for Storybook.

**Tailwind spacing collision.** Figma's `spacing/8` means 8px; Tailwind v4's bare `p-8` means `8 × 0.25rem` = 32px. Both want the `--spacing-8` theme key. Our tokens are emitted with a `px` suffix — **use `px-16px` / `gap-8px` / `h-32px` for any exact-token value, never bare `p-4` / `gap-2`.** Bare numbered classes are a different, unrelated scale, and `npm run lint:tokens` now rejects them. This shipped a visually broken Button once; typecheck and build both stayed green.

**`npm test` runs every story three times** (dark, light, high contrast — one Vitest project per theme, `VITE_SB_THEME`), each with axe including colour contrast. A contrast alert in the Storybook panel that the tests do not reproduce is worth checking for a theme switch caught mid-transition; the preview applies globals before render to prevent that.

**Verify in the browser, not the compiler.** Every real bug in this project's history passed typecheck and build. Check Storybook, and check both themes (`data-theme="light"` on the iframe root).

**`peer-*` only reaches true siblings.** Checkbox / Radio / Switch use a visually-hidden input with `peer`, and the visible box/knob must be a **direct sibling**, not nested inside another element.

## Figma MCP working rules

Use the **plugin** server (`mcp__plugin_figma_figma__use_figma`) for anything that writes. The Dev Mode server (`mcp__Figma__*`) is read/inspect only. Load the `figma-use` skill before calling `use_figma` and pass `skillNames: 'figma-use'`.

Accumulated API gotchas, each found the hard way:

- **Opacity variables are stored in percent, not 0–1.** `opacity/loading = 0.7` renders at 0.7%. Correct values are `70` / `18` / `60`; export as value ÷ 100. Binding a wrong value silently breaks every consumer while the script reports success.
- **`addComponentProperty(name, "INSTANCE_SWAP", default)` wants a component's node id** (`"2104:2"`), not its `key`.
- **A freshly cloned instance's nested children are not traversable in the same tick.** `clone.findOne(...)` returns null right after `clone()` + `appendChild()`. Split clone-then-edit-nested-content across two `use_figma` calls.
- **`get_metadata` with no nodeId only ever lists "Cover"** for this file, despite ~26 pages. Not a broken connection. Enumerate with `figma.root.children` instead.
- **`figma.createAutoLayout()` / `createFrame()` leave a default white fill.** Set `fills = []` on structural wrappers or they render as white cards over dark pages.
- **`node.clone()` parents the clone to the current page**, not to the source's parent. `appendChild` before setting frame-relative x/y.
- Colours are 0–1, not 0–255. Fills are read-only arrays — clone, modify, reassign. `figma.notify()` throws. Switch pages only with `await figma.setCurrentPageAsync(page)`, at most once per call.

**Always verify writes visually.** Two bugs this week were invisible to the returning script and only showed up in a screenshot.

- **Pattern fills cannot be written** (`type: 'PATTERN'` fails validation). Chart textures are `IMAGE` fills with `scaleMode: 'TILE'`, made with `figma.createImage(figma.base64Decode(png))`; the Chart Texture set on Data Display holds the canonical tiles, so copy fills from it.
- **Variant option order is stored separately from child order.** Reordering children does not reorder the instance panel. Rename each option to a temporary value in one call, then back in the next, in the order you want.
- **Cross-collection aliases resolve in the layer's own mode for the target collection**, not the referencing collection's mode. That is why theme-specific primitives keep -dark / -light suffixes.
- Run `scripts/figma/lint-variants.js` (read-only, paste as `use_figma` code) after adding or changing a component; extend its vocabulary deliberately.

## Conventions

- Everything is in English: identifiers, user-facing copy, sample data, Figma text. Numbers and dates are en-US (`1,284.5`, `12.5%`, `$128,450`, `Wed, May 27, 2026`); `formatChartNumber` is the one formatter.
- Build from token classes only — no raw hex, no magic numbers. Text: prefer the role utilities (`text-body-default`, `text-title-large` …) over raw size classes; add new ones to the font-size group in `src/lib/utils.ts` or tailwind-merge will drop them.
- Density is `data-density="compact"`; sized controls use `h-control-sm|md|lg`, table cells `py-table-cell-y`, cards `p-container-md` and chart cards / panels `p-container-sm`, never a fixed `h-36px` or `p-16px`, so they follow it.
- Motion (v1.9): bare `transition-*` is `duration/fast` + `easing/standard`; `duration-base` for turning/moving in place, `duration-slow` for surfaces that travel. Overlays enter (`animate-pop-in`, `animate-slide-in-right|up`, `animate-rise-in`, `animate-fade-in`) and close instantly. Reduced motion is one global rule in `src/theme.css` — never `motion-safe:` in a component. Tests run with reduced motion on.
- Status colour by role: `bg-semantic-<status>` solid (Badge, dots), `bg-semantic-<status>-surface` + `text-semantic-<status>-foreground` for tints, `text-text-<status>` for status text or icons on a neutral surface. All are ramp steps; never add a one-off status primitive.
- Keyboard: composite widgets (Tabs, Segmented Control, Menu) use `moveFocus` from `src/lib/rovingFocus.ts`: one Tab stop, arrows inside. `src/docs/keyboard.json` is the per-component Keyboard & accessibility table on docs pages and in Markdown; update it when a component's keys change. Each Figma description carries `Use it when —` and `Try instead —` paragraphs; keep them when editing.
- Anything with `role="img"` needs a text alternative. Charts use `describeChart(kind, series, categories)` from Legend as their default `aria-label`.
- Focus is one utility: `focus-visible:focus-ring` (or `peer-focus-visible:focus-ring` on the visible box of a hidden-input control). Never `ring-*` or a border recolour for focus. Forced Focus states in stories need `focus-ring!` to beat a base `outline-none`.
- Sample copy is generic business and analytics data (Account 4021, Sales, USD, Conversion). The placeholder person is Laura Romero (LR). Never farming vocabulary.
- Figma variant axes map to a real API: `State=Hover/Focus/Disabled` become CSS pseudo-classes, not props. `State=Loading` has no native equivalent, so it becomes a real prop.
- A component's Storybook grid should mirror the Figma variant grid, so a visual diff is a straight comparison.
- Large Figma variant sets use a manual grid (`layoutMode = 'NONE'`), matching Button and Icon Button. Growing a set means shifting everything below it on the page.
- Component status: there are no status labels. Every component in the file has been through a full review pass (Beta tags were retired in changelog v0.68). When work ships, delete the item from the Figma Roadmap page and add an entry to `docs/figma-changelog.md`.
- **Record design decisions where the designer will find them** — as a `Why —` note in the Figma component's description, not only in a commit message or a changelog line. If the decision applies system-wide, it belongs on the Decisions card on About & Guidelines instead.
- When adding text to a Figma documentation page, **bind the fill to a token**. Four changelog entries sat unbound at pure black on a dark card, effectively invisible, until a screenshot caught it.

## Commands

```bash
npm run dev                # Storybook at localhost:6006
npm run build              # library build -> dist/
npm run typecheck
npm run tokens             # validate tokens/ and regenerate src/tokens/*
npm run tokens:figma       # write build/figma/*.js to push tokens into Figma
npm run lint:tokens        # fail on raw Tailwind classes that bypass tokens
npm run pack:local         # build + pack to .pack/design-system.tgz for projects using the system
npm run changeset          # record what shipped
```

## Projects that use the system

Projects install the tarball from `npm run pack:local` (`.pack/design-system.tgz`) and follow `src/docs/USING.md`, which ships in the package with `llms.txt` and the component pages. Keep USING.md current when setup or rules change; it is the contract with every consuming project and its agents. The package name appears only in `package.json` (read by `scripts/build-docs.mjs`) and in USING.md's guidance, because the system will be renamed: a consuming project keeps the name in `package.json`, its CSS `@import` and one `src/design-system.ts` re-export. Gaps come back as each project's `DESIGN-SYSTEM-GAPS.md`.

## Project history

Session memory for this project lives in `~/.claude/projects/-Users-andres-Documents-anm-design-system/memory/`: scaffold, token pipeline, the Figma Roadmap page, git remote, and `project_figma_file_history.md`, **the long history of the Figma file itself** (~45KB: the four-phase UX audit, every component build, page and node ids). Read that one before any substantial Figma work.

`field-work` is a **UI reference only, never a mapping target** — treat any resemblance as coincidental until reconciliation happens deliberately.
