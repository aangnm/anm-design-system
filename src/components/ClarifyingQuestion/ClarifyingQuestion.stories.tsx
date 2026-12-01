import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ClarifyingQuestion, type ClarifyingQuestionProps } from './ClarifyingQuestion'

const meta: Meta<typeof ClarifyingQuestion> = {
  title: 'AI/Clarifying Question',
  component: ClarifyingQuestion,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof ClarifyingQuestion>

const props: ClarifyingQuestionProps = {
  overline: 'Sales agent needs an answer',
  question: 'Which May total should the report use?',
  context: 'Sales and Billing disagree by $1,284.50 for Account 4021. Billing still counts the duplicate charges.',
  options: [
    { label: 'Use the Billing total', hint: '$129,734.50, duplicate charges included' },
    { label: 'Use the Sales total', hint: '$128,450.00, duplicate charges removed' },
    { label: 'Show both, side by side' },
  ],
  onSkip: () => {},
  answeredNote: 'Answered by Laura Romero · 9:44 AM',
}

export const Playground: Story = {
  args: props,
  decorators: [(Story) => <div className="max-w-[480px]"><Story /></div>],
}

/** Mirrors the Figma grid: Open and Answered. */
export const Variants: Story = {
  render: () => (
    <div className="grid max-w-[992px] grid-cols-1 items-start gap-32px md:grid-cols-2">
      <ClarifyingQuestion {...props} />
      <ClarifyingQuestion {...props} overline="Sales agent asked" answer={{ index: 1, text: 'Use the Sales total' }} />
    </div>
  ),
}

/** Key 2 picks the second answer from anywhere in the card; Continue then folds it. */
export const Keyboard: Story = {
  args: props,
  decorators: [(Story) => <div className="max-w-[480px]"><Story /></div>],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    const radios = c.getAllByRole('radio')
    radios[0].focus()
    await userEvent.keyboard('2')
    await expect(radios[1]).toHaveAttribute('aria-checked', 'true')
    await expect(radios[1]).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(radios[2]).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(c.getByRole('button', { name: 'Continue' }))
    await expect(c.getByText('Show both, side by side')).toBeVisible()
  },
}
