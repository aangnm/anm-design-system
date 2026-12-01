import type { Meta, StoryObj } from '@storybook/react-vite'
import { BarChart3, FileText, Search, TrendingUp } from 'lucide-react'
import { StarterCards } from './StarterCards'

const meta: Meta<typeof StarterCards> = {
  title: 'AI/Starter Cards',
  component: StarterCards,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-[640px]"><Story /></div>],
}
export default meta
type Story = StoryObj<typeof StarterCards>

const ITEMS = [
  { title: 'Summarise May sales', description: 'Totals, the top 3 accounts and what changed since April.', icon: <BarChart3 />, prompt: 'Summarise May 2026 sales' },
  { title: 'Find unusual refunds', description: 'Refunds over $500 this month, with the account and reason.', icon: <Search /> },
  { title: 'Forecast June revenue', description: 'A range for June 2026 with the assumptions behind it.', icon: <TrendingUp /> },
  { title: 'Draft the monthly review', description: 'A report for Leadership you can edit before sharing.', icon: <FileText /> },
]

export const Playground: Story = {
  args: { items: ITEMS, onSelect: () => {} },
}

/** Two cards, then four. Cards sharing a row stretch to the tallest; on phones they stack. */
export const Counts: Story = {
  render: () => (
    <div className="flex flex-col gap-24px">
      <StarterCards items={ITEMS.slice(0, 2)} onSelect={() => {}} />
      <StarterCards items={ITEMS} onSelect={() => {}} />
    </div>
  ),
}
