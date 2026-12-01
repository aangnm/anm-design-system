import type { Meta, StoryObj } from '@storybook/react-vite'
import { ContextMeter } from './ContextMeter'

const meta: Meta<typeof ContextMeter> = {
  title: 'AI/Context Meter',
  component: ContextMeter,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="pt-48px"><Story /></div>],
}
export default meta
type Story = StoryObj<typeof ContextMeter>

export const Playground: Story = {
  args: { used: 48640, limit: 128000 },
}

/** Mirrors the Figma grid: Normal, High (from 80%) and Full (from 95%). Hover or focus for the token counts. */
export const Levels: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-32px">
      <ContextMeter used={48640} limit={128000} />
      <ContextMeter used={107520} limit={128000} />
      <ContextMeter used={124160} limit={128000} />
      <ContextMeter used={48640} limit={128000} showLabel={false} />
    </div>
  ),
}
