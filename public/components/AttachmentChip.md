# AttachmentChip

> A file going with a message: in Prompt Input's attachments row before sending, and above the person's own message after. A tile with the file's kind, the name, one line of meta and Remove.

## When to use

**Use it when** a message carries files: a spreadsheet to analyse, a PDF to summarise, a screenshot.

**Try instead:** File Upload for a form's file field; Sources for files the agent cited.

## Import

```tsx
import { AttachmentChip } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `name` | `string` | yes | File name: "may-sales.xlsx". |
| `meta` | `string` | no | One line under the name: "XLSX · 248 KB". Replaced while uploading or on error. |
| `kind` | `AttachmentKind` | no | Picks the icon. Default `file`. |
| `icon` | `ReactNode` | no | Replaces the kind icon. |
| `status` | `'ready' \| 'uploading' \| 'error'` | no |  |
| `errorMessage` | `string` | no | Plain-language reason, shown when `status="error"`: "Too large — 25 MB max". |
| `onRemove` | `() => void` | no | Shows Remove. |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves to Remove |
| Enter / Space | Removes the file |

Remove is named for the file ("Remove may-sales.xlsx"). Uploading is aria-busy with "Uploading…" in words; an error is an alert with the reason.

## Design notes (from Figma)

Why — a chip, not a link list, because an attachment is part of the message being written: it sits above the text it belongs to and leaves with Remove. Uploading shows a spinner and "Uploading…"; Error turns the meta line into the reason in text/error with an alert icon and a red edge, so the state is in words, not only colour. Remove is the only control and is named for the file it removes.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-attachment-chip--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2921-1383 (Attachment Chip, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/AttachmentChip/AttachmentChip.tsx
