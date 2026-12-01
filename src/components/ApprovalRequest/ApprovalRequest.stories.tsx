import type { Meta, StoryObj } from '@storybook/react-vite'
import { ApprovalRequest, type ApprovalRequestProps } from './ApprovalRequest'

const meta: Meta<typeof ApprovalRequest> = {
  title: 'AI/Approval Request',
  component: ApprovalRequest,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof ApprovalRequest>

const low: ApprovalRequestProps = {
  overline: 'Billing agent · Account 4021',
  title: 'Refund 3 invoices',
  description: 'Refunds $1,284.50 to Account 4021 for the duplicate May charges.',
  risk: 'low',
  expiry: 'Expires in 9 min',
  details: [
    { label: 'Tool', value: 'billing.refund', mono: true },
    { label: 'Amount', value: '$1,284.50' },
    { label: 'Invoices', value: 'INV-2041, INV-2042 +1' },
    { label: 'To', value: 'Original card ••8812' },
  ],
}

const high: ApprovalRequestProps = {
  overline: 'Reports agent · Sales workspace',
  title: 'Delete 18 archived reports',
  description: 'Removes every report archived before Jan 1, 2026, with its schedules and shared links.',
  risk: 'high',
  warning: 'Deleted reports can’t be recovered.',
  expiry: 'Expires in 30 min',
  details: [
    { label: 'Tool', value: 'reports.delete', mono: true },
    { label: 'Reports', value: '18' },
    { label: 'Owner', value: 'Laura Romero' },
    { label: 'Shared with', value: '4 teams' },
  ],
}

export const Playground: Story = {
  args: { ...low, decidedAt: '9:44 AM' },
  decorators: [(Story) => <div className="max-w-[480px]"><Story /></div>],
}

/** Mirrors the Figma grid: Low and High risk, each Pending, Allowed and Denied. */
export const Variants: Story = {
  render: () => (
    <div className="grid max-w-[992px] grid-cols-1 gap-32px md:grid-cols-2">
      {(['pending', 'allowed', 'denied'] as const).flatMap((status) =>
        [low, high].map((p) => <ApprovalRequest key={`${p.risk}-${status}`} {...p} status={status} decidedAt="9:44 AM" />),
      )}
    </div>
  ),
}
