import { useId, useState, type HTMLAttributes } from 'react'
import { formatChartNumber } from '@/components/Legend'
import { cn } from '@/lib/utils'

// Context Meter (AI page, Figma v1.8): how much of the model's context window
// a conversation has used — a small ring and the percentage, for the foot of
// Prompt Input or a chat header. The exact token counts are in its tooltip.
//
// Why — people lose earlier messages without warning when a context window
// fills; this makes the limit visible before it bites. Three levels, not a
// gradient: Normal stays quiet, High (from 80%) turns warning so there is time
// to start fresh, Full (from 95%) turns error. The level is in the words and
// the arc length, not only the colour, and the label can hide where space is
// tight; the tooltip and the accessible name keep the numbers. The tooltip
// opens on hover and focus and closes with Escape.

export interface ContextMeterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Tokens used so far. */
  used: number
  /** The model's context window, in tokens. */
  limit: number
  /** Show "38% of context" next to the ring. Default true. */
  showLabel?: boolean
}

export type ContextLevel = 'normal' | 'high' | 'full'

export function contextLevel(pct: number): ContextLevel {
  return pct >= 95 ? 'full' : pct >= 80 ? 'high' : 'normal'
}

const LEVEL = {
  normal: { arc: 'stroke-interactive-primary', text: 'text-text-secondary', word: '' },
  high: { arc: 'stroke-semantic-warning', text: 'text-text-warning', word: 'Nearly full. ' },
  full: { arc: 'stroke-semantic-error', text: 'text-text-error', word: 'Full. ' },
} as const

const R = 6.75
const CIRC = 2 * Math.PI * R

export function ContextMeter({ used, limit, showLabel = true, className, onMouseEnter, onMouseLeave, onFocus, onBlur, onKeyDown, ...props }: ContextMeterProps) {
  const pct = limit > 0 ? Math.min(100, Math.max(0, Math.round((used / limit) * 100))) : 0
  const level = contextLevel(pct)
  const l = LEVEL[level]
  const [open, setOpen] = useState(false)
  const tipId = useId()
  const counts = `${formatChartNumber(used)} of ${formatChartNumber(limit)} tokens`

  return (
    <div
      role="meter"
      aria-label="Context used"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={`${l.word}${pct}% of context, ${counts}`}
      aria-describedby={open ? tipId : undefined}
      tabIndex={0}
      onMouseEnter={(e) => { setOpen(true); onMouseEnter?.(e) }}
      onMouseLeave={(e) => { setOpen(false); onMouseLeave?.(e) }}
      onFocus={(e) => { setOpen(true); onFocus?.(e) }}
      onBlur={(e) => { setOpen(false); onBlur?.(e) }}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); onKeyDown?.(e) }}
      className={cn('relative inline-flex items-center gap-6px rounded-pill px-8px py-4px outline-none focus-visible:focus-ring', className)}
      {...props}
    >
      <svg viewBox="0 0 16 16" className="size-16px shrink-0 -rotate-90" aria-hidden>
        <circle cx="8" cy="8" r={R} fill="none" strokeWidth="2.5" className="stroke-border-default" />
        <circle cx="8" cy="8" r={R} fill="none" strokeWidth="2.5" strokeDasharray={`${(CIRC * pct) / 100} ${CIRC}`} className={l.arc} />
      </svg>
      {showLabel ? <span className={cn('text-label-default font-medium tabular-nums', l.text)}>{pct}% of context</span> : null}
      {open ? (
        <span
          id={tipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-[var(--z-index-tooltip)] mb-6px animate-pop-in -translate-x-1/2 whitespace-nowrap rounded-md bg-surface-container-high px-10px py-6px text-body-small text-text-primary shadow-md"
        >
          {counts}
        </span>
      ) : null}
    </div>
  )
}
