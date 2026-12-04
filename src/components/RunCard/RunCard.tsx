import { useId, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, CircleDashed, LoaderCircle, RotateCcw, Square } from 'lucide-react'
import { Button } from '@/components/Button'
import { Tag } from '@/components/Tag'
import { cn } from '@/lib/utils'

// Run Card (AI page, Figma v1.8): an agent run while it happens and after —
// the task, its status in words, each step with its own status and timing,
// and the one action that fits the moment (Stop while running, Retry after an
// error). Each step mirrors the Run Step sub-component in Figma.
//
// Why — a long agent task must stay legible and interruptible. The plan is
// shown up front, pending steps dimmed rather than hidden, so the person sees
// what will happen before it does. Stop is always one click away while running
// and is a Secondary, never hidden in a menu. A failed step says what happened
// and that nothing was changed, so retrying is a safe choice. Status is a Tag
// with words and each step's icon has a hidden word ("Done:"), never colour
// alone. The rail joins steps the way Timeline joins events.

export type RunStatus = 'running' | 'done' | 'error' | 'stopped'
export type RunStepStatus = 'done' | 'running' | 'pending' | 'error'

export interface RunStep {
  label: string
  status: RunStepStatus
  /** One line under the label: a result ("4 sections · 18 accounts") or, on error, what happened. */
  detail?: ReactNode
  /** The tool call, in monospace: `sales.query(period: "2026-05")`. */
  call?: string
  /** "1.4s". Pending steps show a dash. */
  duration?: string
}

export interface RunCardProps {
  /** The task: "Build the May sales report". */
  title: string
  /** Which agent and run: "Sales agent · Run 482". */
  overline?: string
  status: RunStatus
  steps: RunStep[]
  /** The line under the title. Defaults to "Step 3 of 5" while running and "5 steps" when done. */
  summary?: string
  /** Left of the footer: "Started 9:42 AM". */
  meta?: ReactNode
  /** Shows Stop while running. */
  onStop?: () => void
  /** Shows Retry after an error. */
  onRetry?: () => void
  /** Your own footer action, e.g. an Open report button when done. */
  action?: ReactNode
  className?: string
}

const RUN = {
  running: { label: 'Running', color: 'neutral' },
  done: { label: 'Done', color: 'success' },
  error: { label: 'Failed', color: 'error' },
  stopped: { label: 'Stopped', color: 'neutral' },
} as const

const STEP = {
  done: { word: 'Done', icon: <CircleCheck className="size-16px text-text-success" aria-hidden /> },
  running: { word: 'Running', icon: <LoaderCircle className="size-16px text-icon-muted animate-spin" aria-hidden /> },
  pending: { word: 'Not started', icon: <CircleDashed className="size-16px text-icon-muted" aria-hidden /> },
  error: { word: 'Failed', icon: <CircleAlert className="size-16px text-text-error" aria-hidden /> },
} as const

function defaultSummary(status: RunStatus, steps: RunStep[]) {
  const n = steps.length
  const at = steps.findIndex((s) => s.status === 'running' || s.status === 'error')
  if (status === 'done') return `${n} steps`
  if (status === 'running') return `Step ${(at === -1 ? steps.filter((s) => s.status === 'done').length : at) + 1} of ${n}`
  const stop = at === -1 ? steps.findIndex((s) => s.status === 'pending') : at
  return `Stopped at step ${(stop === -1 ? n - 1 : stop) + 1} of ${n}`
}

export function RunCard({ title, overline, status, steps, summary, meta, onStop, onRetry, action, className }: RunCardProps) {
  const titleId = useId()
  const s = RUN[status]
  const button =
    status === 'running' && onStop ? (
      <Button size="sm" variant="secondary" leadingIcon={<Square />} onClick={onStop}>Stop</Button>
    ) : status === 'error' && onRetry ? (
      <Button size="sm" variant="secondary" leadingIcon={<RotateCcw />} onClick={onRetry}>Retry</Button>
    ) : (
      action ?? null
    )

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === 'running' || undefined}
      className={cn('flex flex-col gap-16px rounded-lg border border-border-default bg-surface-container p-container-md', className)}
    >
      <div className="flex items-start gap-12px">
        <div className="flex min-w-0px flex-1 flex-col gap-2px">
          {overline ? <p className="m-0px text-label-default font-medium text-text-secondary">{overline}</p> : null}
          <h3 id={titleId} className="m-0px text-title-default font-semibold text-text-primary">{title}</h3>
          <p className="m-0px text-label-default text-text-secondary" aria-live="polite">{summary ?? defaultSummary(status, steps)}</p>
        </div>
        <Tag color={s.color} className="shrink-0">{s.label}</Tag>
      </div>

      <ol className="m-0px flex list-none flex-col p-0px">
        {steps.map((step, i) => {
          const last = i === steps.length - 1
          const st = STEP[step.status]
          const pending = step.status === 'pending'
          return (
            <li key={i} className="flex items-stretch gap-12px">
              <div className="flex w-16px shrink-0 flex-col items-center gap-4px pt-2px" aria-hidden>
                {st.icon}
                {!last ? <span className="w-[2px] flex-1 rounded-pill bg-border-emphasis" /> : null}
              </div>
              <div className={cn('flex min-w-0px flex-1 flex-col gap-2px', !last && 'pb-16px')}>
                <div className="flex items-start justify-between gap-12px">
                  <p className={cn('m-0px text-body-small font-medium', pending ? 'text-text-secondary' : 'text-text-primary')}>
                    <span className="sr-only">{st.word}: </span>
                    {step.label}
                  </p>
                  <span className="shrink-0 text-label-default tabular-nums text-text-secondary">
                    {pending ? <span aria-label="No time yet">—</span> : step.duration}
                  </span>
                </div>
                {step.detail && !pending ? (
                  <p className={cn('m-0px text-body-small', step.status === 'error' ? 'text-text-error' : 'text-text-secondary')}>{step.detail}</p>
                ) : null}
                {step.call && !pending ? <p className="m-0px break-all font-mono text-label-default text-text-secondary">{step.call}</p> : null}
              </div>
            </li>
          )
        })}
      </ol>

      {meta || button ? (
        <div className="flex min-h-44px flex-wrap items-center justify-between gap-8px border-t border-border-subtle pt-12px">
          <p className="m-0px text-label-default text-text-secondary">{meta}</p>
          {button}
        </div>
      ) : null}
    </article>
  )
}
