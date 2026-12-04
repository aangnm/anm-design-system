import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Drawer } from './Drawer'

const meta: Meta<typeof Drawer> = {
  title: 'Feedback & Overlays/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  args: {
    overlay: false,
    title: 'Task detail',
    items: [
      { label: 'Account', value: 'Account 4021' },
      { label: 'Category', value: 'Sales' },
      { label: 'Owner', value: 'Laura Romero' },
      { label: 'Notes', value: 'Review the reconciliation before close — difference reported in Wk 21.' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="bg-surface-page p-32px">
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof Drawer>

export const Playground: Story = {}

// "Drawer over scrim": docked right above the Scrim; click the scrim to close.
export const OverScrim: Story = {
  render: (args) => {
    const [open, setOpen] = useState(true)
    return (
      <div className="relative h-[640px] overflow-hidden bg-surface-page [transform:translateZ(0)]">
        <div className="p-24px">
          <button type="button" className="text-body-default text-text-primary underline" onClick={() => setOpen(true)}>
            Open drawer
          </button>
        </div>
        {open ? <Drawer {...args} overlay onClose={() => setOpen(false)} onCancel={() => setOpen(false)} /> : null}
      </div>
    )
  },
}
