import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowUpRight } from 'lucide-react'
import { Button } from '@/components/Button'
import { Badge } from '@/components/Badge'
import { Stat } from '@/components/Stat'
import { ChoiceTile } from '@/components/ChoiceTile'
import { DonutChart } from '@/components/DonutChart'

// The landing page of the Storybook: what the system is, how it is built, and
// a few live components in the current theme. Not exported from the package.

const meta: Meta = {
  title: 'Introduction',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
}
export default meta

const principles = [
  ['By hand or with AI agents', 'Designers and engineers can build a product however they like, by hand in Figma or in code, and AI agents can prototype with the same components. Every component documents why it looks the way it does, how its Figma properties map to props, and every state as a story, so a person or an agent reuses what is here instead of guessing.'],
  ['Tokens are code', 'Tokens live in the repository as W3C DTCG JSON and change by pull request, reviewed and versioned like code. CSS, Tailwind classes, TypeScript and the Figma variables are all generated from them, so design and code cannot drift.'],
  ['One rule per concern', 'Hover, Focus and Disabled are real CSS states, not props. One surface order (page < container < container-high), one hover (an 8% state layer), one focus ring (2px, 2px outside), one status palette from the colour ramps.'],
  ['Analytics and AI, in depth', 'Two sets go further than a general kit: analytics dashboards (Data Table with filters and date ranges, eleven chart types with hover readouts) and AI elements (chat with message actions and attachments, starter cards, prompt input, reasoning, tool calls, agent runs, approvals and clarifying questions, sources and citations). Blocks put them together as whole screens.'],
  ['Readable by agents', 'Every component is also published as Markdown with when to use it, its import, props, keyboard and design notes; llms.txt indexes them and llms-full.txt holds them all. Copy page and Copy prompt on each docs page hand an agent exactly what a person reads.'],
  ['Accessible by default', 'Text clears AA in both themes and AAA in High contrast; controls clear 3:1; every target is at least 24 × 24 and 48 × 48 on touch; every chart has a text alternative.'],
]

const stack = ['React 19', 'TypeScript', 'Tailwind CSS v4', 'class-variance-authority', 'Storybook', 'Changesets']

export const Overview: StoryObj = {
  render: () => (
    <div className="-m-32px min-h-screen bg-surface-page px-16px py-32px md:px-48px md:py-56px">
      <div className="mx-auto flex max-w-[960px] flex-col gap-48px">
        <header className="flex flex-col gap-16px">
          <span className="text-text-xxs font-semibold uppercase tracking-wider text-text-secondary">Product design system</span>
          <h1 className="m-0px text-display-2xl font-semibold text-text-primary">anm design system</h1>
          <p className="m-0px max-w-[640px] text-text-lg leading-7 text-text-secondary">
            Tokens, components and patterns for building products, by hand in Figma or in code, or with AI agents. Two sets go
            deeper: analytics dashboards (charts, the Data Table, KPIs, dashboard layouts) and AI elements (chat, prompt input, reasoning,
            tool calls, agent runs, sources). Dark and light themes, a high-contrast
            mode, two densities, and a component library that maps one to one to the Figma file.
          </p>
          <div className="flex flex-wrap gap-8px">
            <Button asChild variant="primary" trailingIcon={<ArrowUpRight className="size-16px" />}>
              <a href="https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System" target="_blank" rel="noreferrer">
                Open in Figma
              </a>
            </Button>
            <Button asChild variant="secondary" trailingIcon={<ArrowUpRight className="size-16px" />}>
              <a href="https://github.com/aangnm/anm-design-system" target="_blank" rel="noreferrer">
                Repository
              </a>
            </Button>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-16px md:grid-cols-2">
          {principles.map(([title, body]) => (
            <div key={title} className="flex flex-col gap-8px rounded-lg border border-border-subtle bg-surface-container p-20px">
              <h2 className="m-0px text-text-base font-semibold leading-6 text-text-primary">{title}</h2>
              <p className="m-0px text-text-sm leading-5 text-text-secondary">{body}</p>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-16px">
          <h2 className="m-0px text-text-xs font-medium uppercase tracking-wider text-text-secondary">Live, in the current theme</h2>
          <div className="grid grid-cols-1 items-stretch gap-16px lg:grid-cols-[minmax(0,1fr)_320px_auto]">
            <Stat label="Total revenue" value="$128,450" delta="12.5%" trend="up" deltaCaption="vs. April" />
            <div className="grid grid-cols-2 gap-8px">
              <ChoiceTile label="Monthly" state="selected" />
              <ChoiceTile label="Yearly" />
              <ChoiceTile label="Sales" state="done" count={3} />
              <ChoiceTile label="Other" state="counted" count={1} />
            </div>
            <DonutChart
              unit="USD"
              parts={[
                { label: 'Sales', series: 1, value: 520 },
                { label: 'Subscriptions', series: 2, value: 380 },
                { label: 'Services', series: 3, value: 250 },
              ]}
            />
          </div>
        </section>

        <footer className="flex flex-wrap items-center gap-8px border-t border-border-subtle pt-24px">
          {stack.map((s) => (
            <Badge key={s}>{s}</Badge>
          ))}
          <span className="ml-auto text-text-xs text-text-secondary">Switch dark and light from the toolbar above.</span>
        </footer>
      </div>
    </div>
  ),
}
