import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Starter Cards (AI page, Figma v1.11): the first thing on an empty chat — two
// to four cards, each a task the agent does well, with a title and one line
// saying what you get. Choosing one sends its prompt. Each card mirrors the
// Starter Card component in Figma.
//
// Why — an empty prompt box asks people to guess what the agent can do.
// Suggestions pills work once a conversation is going; on a blank screen a
// card has room to say what the answer will contain, which is what people
// decide on. Cards share a row and stretch to the tallest (even row heights),
// stack to one column on phones, and are buttons named by their title, with
// the description as their description.

export interface StarterCard {
  title: string
  /** One line on what the answer contains. */
  description?: string
  /** Text sent when chosen; defaults to the title. */
  prompt?: string
  icon?: ReactNode
}

export interface StarterCardsProps {
  items: StarterCard[]
  onSelect: (prompt: string) => void
  /** Names the group. Default "Ways to start". */
  'aria-label'?: string
  className?: string
}

export function StarterCards({ items, onSelect, 'aria-label': ariaLabel = 'Ways to start', className }: StarterCardsProps) {
  return (
    <ul aria-label={ariaLabel} className={cn('m-0px grid list-none grid-cols-1 items-stretch gap-12px p-0px sm:grid-cols-2', className)}>
      {items.slice(0, 4).map((c) => (
        <li key={c.title} className="flex">
          <button
            type="button"
            onClick={() => onSelect(c.prompt ?? c.title)}
            className="relative flex w-full flex-col items-start gap-8px rounded-lg border border-border-default bg-surface-container p-container-sm text-left outline-none transition-colors state-layer hover:state-hover hover:border-border-emphasis focus-visible:focus-ring"
          >
            {c.icon ? (
              <span aria-hidden className="flex size-32px items-center justify-center rounded-md bg-surface-container-high text-icon-muted [&>svg]:size-16px">
                {c.icon}
              </span>
            ) : null}
            <span className="flex flex-col gap-2px">
              <span className="text-body-small font-medium text-text-primary">{c.title}</span>
              {c.description ? <span className="text-label-default text-text-secondary">{c.description}</span> : null}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
