import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ChatMessage, ChatThread } from '@/components/ChatMessage'
import { BranchSwitcher, MessageActions, type MessageFeedback } from './MessageActions'

const meta: Meta<typeof MessageActions> = {
  title: 'AI/Message Actions',
  component: MessageActions,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof MessageActions>

const ANSWER = 'Three accounts grew more than 20% in May 2026: Account 4105, Account 4063 and Account 4021.'
const VERSIONS = [
  'Three accounts grew more than 20% in May 2026: Account 4105, Account 4063 and Account 4021.',
  'Account 4105 grew fastest in May 2026, up 31.4% to $18,420, followed by Account 4063 and Account 4021.',
  'In May 2026, 3 of 18 accounts grew more than 20%. All three are in Subscriptions.',
]

/** Under an answer, the way Chat Message shows it. Regenerate adds a version; the Branch Switcher steps between them. */
export const Playground: Story = {
  render: function Render() {
    const [versions, setVersions] = useState(VERSIONS.slice(0, 2))
    const [index, setIndex] = useState(1)
    const [feedback, setFeedback] = useState<MessageFeedback>(null)
    return (
      <ChatThread aria-label="Conversation with the assistant">
        <ChatMessage
          from="assistant"
          name="Assistant"
          time="2:14 PM"
          actions={
            <MessageActions
              copyText={versions[index]}
              onRegenerate={() => {
                const next = [...versions, VERSIONS[versions.length % VERSIONS.length]]
                setVersions(next)
                setIndex(next.length - 1)
              }}
              feedback={feedback}
              onFeedback={setFeedback}
              branch={<BranchSwitcher index={index} count={versions.length} onChange={setIndex} />}
            />
          }
        >
          <p>{versions[index]}</p>
        </ChatMessage>
      </ChatThread>
    )
  },
}

/** Mirrors the Figma grid: Feedback None / Good / Bad, then with a Branch Switcher. */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-16px">
      <MessageActions copyText={ANSWER} onRegenerate={() => {}} onFeedback={() => {}} />
      <MessageActions copyText={ANSWER} onRegenerate={() => {}} onFeedback={() => {}} defaultFeedback="good" />
      <MessageActions copyText={ANSWER} onRegenerate={() => {}} onFeedback={() => {}} defaultFeedback="bad" />
      <MessageActions copyText={ANSWER} onRegenerate={() => {}} onFeedback={() => {}} branch={<BranchSwitcher index={1} count={3} onChange={() => {}} />} />
    </div>
  ),
}

/** Branch Switcher on its own: first, middle and last of three. Previous is disabled on the first, Next on the last. */
export const Branches: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-16px">
      <BranchSwitcher index={0} count={3} onChange={() => {}} />
      <BranchSwitcher index={1} count={3} onChange={() => {}} />
      <BranchSwitcher index={2} count={3} onChange={() => {}} />
    </div>
  ),
}

/** Rating toggles: Good answer is pressed, choosing Bad moves the rating, choosing Bad again clears it. */
export const Rating: Story = {
  render: () => <MessageActions copyText={ANSWER} onFeedback={() => {}} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    const good = c.getByRole('button', { name: 'Good answer' })
    const bad = c.getByRole('button', { name: 'Bad answer' })
    await userEvent.click(good)
    await expect(good).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(bad)
    await expect(good).toHaveAttribute('aria-pressed', 'false')
    await expect(bad).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(bad)
    await expect(bad).toHaveAttribute('aria-pressed', 'false')
  },
}
