import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { PromptInput } from '@/components/PromptInput'
import { AttachmentChip } from './AttachmentChip'

const meta: Meta<typeof AttachmentChip> = {
  title: 'AI/Attachment Chip',
  component: AttachmentChip,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof AttachmentChip>

export const Playground: Story = {
  args: { name: 'may-sales.xlsx', meta: 'XLSX · 248 KB', kind: 'sheet', onRemove: () => {} },
}

/** Mirrors the Figma grid: State Ready / Uploading / Error, and the three kinds. */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-16px">
      <div className="flex flex-wrap gap-8px">
        <AttachmentChip name="may-sales.xlsx" meta="XLSX · 248 KB" kind="sheet" onRemove={() => {}} />
        <AttachmentChip name="q2-review-draft.pdf" status="uploading" onRemove={() => {}} />
        <AttachmentChip name="all-accounts-2026.csv" status="error" errorMessage="Too large — 25 MB max" kind="sheet" onRemove={() => {}} />
      </div>
      <div className="flex flex-wrap gap-8px">
        <AttachmentChip name="q2-review-draft.pdf" meta="PDF · 1.2 MB" kind="file" onRemove={() => {}} />
        <AttachmentChip name="dashboard-screenshot.png" meta="PNG · 640 KB" kind="image" onRemove={() => {}} />
        <AttachmentChip name="may-sales.xlsx" meta="XLSX · 248 KB" kind="sheet" />
      </div>
    </div>
  ),
}

/** In Prompt Input's attachments row, before sending. */
export const InPromptInput: Story = {
  render: function Render() {
    const [value, setValue] = useState('Compare these with April')
    const [files, setFiles] = useState(['may-sales.xlsx', 'q2-review-draft.pdf'])
    return (
      <div className="max-w-[640px]">
        <PromptInput
          value={value}
          onChange={setValue}
          onSubmit={() => setValue('')}
          attachments={files.map((f) => (
            <AttachmentChip
              key={f}
              name={f}
              meta={f.endsWith('.xlsx') ? 'XLSX · 248 KB' : 'PDF · 1.2 MB'}
              kind={f.endsWith('.xlsx') ? 'sheet' : 'file'}
              onRemove={() => setFiles(files.filter((x) => x !== f))}
            />
          ))}
        />
      </div>
    )
  },
}
