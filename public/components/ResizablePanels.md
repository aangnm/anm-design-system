# ResizablePanels

> Two or more panels side by side (or stacked) with a handle between each pair that drags to resize — a chart beside its table, a list beside its detail, an AI chat beside the canvas it works on.

## When to use

**Use it when** two views work together and people should set the split: a chart beside its table, a chat beside a canvas.

**Try instead:** a fixed layout when the split never needs to change; Drawer for an occasional side flow.

## Import

```tsx
import { ResizablePanels } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `children` | `ReactNode` | yes | One child per panel; handles go between them. |
| `direction` | `'horizontal' \| 'vertical'` | no | `horizontal` puts panels side by side; `vertical` stacks them. |
| `defaultSizes` | `number[]` | no | Starting sizes in percent, one per panel; defaults to equal. |
| `minSizes` | `number[]` | no | Smallest size in percent, one per panel; defaults to 10 each. |
| `panelLabels` | `string[]` | no | Accessible name of each panel, used to label its handle. |
| `withHandle` | `boolean` | no | Shows a grip on each handle. |
| `onSizesChange` | `(sizes: number[]) => void` | no |  |
| `stackBelow` | `number` | no | Container width (px) below which panels stack and handles hide; 0 never stacks. Default 640. |

Also accepts every attribute of `Omit<HTMLAttributes<HTMLDivElement>, 'children'>` (spread onto the root element).

## Keyboard & accessibility

| Key | Does |
|---|---|
| ← → / ↑ ↓ | Move the handle 2% |
| Shift + arrow | Move it 10% |
| Home / End | Go to the limits |
| Enter | Reset the default split |

Each handle is a focusable separator with its panel's size as aria-valuenow, so dragging is never the only way.

## Design notes (from Figma)

Why — dashboards are read differently by different people, so the split should be theirs to set, inside limits the layout can survive (minSizes in code). The handle is a 1px border/subtle line, the same weight as a card edge, so a resizable layout looks like a normal one until it is touched; hover and drag raise it to border/emphasis. Show grip adds a grip for layouts where the affordance must be obvious (a first-run dashboard, touch screens).

Accessibility — each handle is a focusable separator with its panel's size as its value. Arrow keys move it 2% (Shift: 10%), Home / End go to the limits, Enter or a double click resets the default split, so dragging is never the only way.

Hit area — the line is 1px but its hit area is 17px (25px on touch), centred on the line.

Narrow screens — below 640px of container width (stackBelow in code) the panels stack at their natural height and the handles hide. A side-by-side split narrower than that leaves both panels too thin to read, and dragging a 17px handle is fiddly on a phone.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/data-display-resizable-panels--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2828-1521 (Resizable Panels, Data Display page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ResizablePanels/ResizablePanels.tsx
