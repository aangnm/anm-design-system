import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@/components/Button'
import { RunCard, type RunStep, type RunStepStatus } from './RunCard'

const meta: Meta<typeof RunCard> = {
  title: 'AI/Run Card',
  component: RunCard,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof RunCard>

const PLAN: Omit<RunStep, 'status'>[] = [
  { label: 'Plan the report', detail: '4 sections · 18 accounts', duration: '1.2s' },
  { label: 'Query sales by account', call: 'sales.query(period: "2026-05")', duration: '2.4s' },
  { label: 'Compare with April', call: 'sales.compare(base: "2026-04")', duration: '1.8s' },
  { label: 'Chart the top 10 accounts', detail: 'Bar chart · 10 bars', duration: '0.9s' },
  { label: 'Write the summary', detail: 'may-sales-summary.md', duration: '3.1s' },
]

const steps = (states: RunStepStatus[]): RunStep[] =>
  PLAN.map((s, i) => {
    const status = states[i]
    if (status === 'running') return { ...s, status, detail: 'Comparing 18 accounts', duration: '0.6s' }
    if (status === 'error') return { ...s, status, detail: 'Timed out after 30 s. Nothing was changed.' }
    return { ...s, status }
  })

const base = { title: 'Build the May sales report', overline: 'Sales agent · Run 482' }

export const Playground: Story = {
  args: { ...base, status: 'running', steps: steps(['done', 'done', 'running', 'pending', 'pending']), meta: 'Started 9:42 AM', onStop: () => {} },
  decorators: [(Story) => <div className="max-w-[480px]"><Story /></div>],
}

/** Mirrors the Figma grid: Running, Done, Error and Stopped. */
export const Variants: Story = {
  render: () => (
    <div className="grid max-w-[992px] grid-cols-1 gap-32px md:grid-cols-2">
      <RunCard {...base} status="running" steps={steps(['done', 'done', 'running', 'pending', 'pending'])} meta="Started 9:42 AM" onStop={() => {}} />
      <RunCard
        {...base}
        status="done"
        summary="5 steps · 9.4s"
        steps={steps(['done', 'done', 'done', 'done', 'done'])}
        meta="Finished 9:42 AM"
        action={<Button size="sm" variant="ghost">Open report</Button>}
      />
      <RunCard {...base} status="error" steps={steps(['done', 'done', 'error', 'pending', 'pending'])} meta="Failed 9:43 AM" onRetry={() => {}} />
      <RunCard {...base} status="stopped" steps={steps(['done', 'done', 'pending', 'pending', 'pending'])} meta="Stopped by Laura Romero · 9:43 AM" />
    </div>
  ),
}
