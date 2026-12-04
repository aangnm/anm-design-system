import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Ban, CircleCheck, ShieldAlert, ShieldCheck, Timer, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/Button'
import { Tag } from '@/components/Tag'
import { cn } from '@/lib/utils'

// Approval Request (AI page, Figma v1.8): a decision an agent can't make
// alone — what it wants to do, how risky it is and the facts to check, then
// Deny, Always allow or Allow once. Once answered, the buttons give way to the
// outcome, in place.
//
// Why — Tool Call's `approval` status is for one step inside a running thread;
// this card is for a consequential action that needs reading first (an amount,
// an account, what can't be undone), often asked outside the chat: an inbox, a
// notification, a queue. Risk is stated in words on a Tag, not by colour
// alone. High risk adds the warning line and drops Always allow, so an
// irreversible action is approved one at a time. Deny is never the Primary.
// After a decision, focus moves to the outcome line, which is a status region,
// so keyboard and screen-reader users hear what happened.

export type ApprovalStatus = 'pending' | 'allowed' | 'always' | 'denied'

export interface ApprovalDetail {
  label: string
  value: ReactNode
  /** Set the value in the mono face, for a tool name such as `billing.refund`. */
  mono?: boolean
}

export interface ApprovalRequestProps {
  /** What the agent wants to do: "Refund 3 invoices". */
  title: string
  /** Which agent, and where: "Billing agent · Account 4021". */
  overline?: string
  /** One line of context. */
  description?: string
  /** `high` turns the Tag red, shows `warning` and hides Always allow. */
  risk?: 'low' | 'high'
  /** What can't be undone, shown with high risk: "Deleted reports can't be recovered." */
  warning?: string
  /** The facts to read before deciding, as label and value rows. */
  details?: ApprovalDetail[]
  /** Shown with a timer while pending: "Expires in 9 min". */
  expiry?: string
  /** Offer Always allow (low risk only). Default true. */
  allowAlways?: boolean
  /** Controlled status. Leave unset to let the card track the decision itself. */
  status?: ApprovalStatus
  defaultStatus?: ApprovalStatus
  /** When the decision was made, shown after the outcome: "9:44 AM". */
  decidedAt?: string
  /** Called with the scope the person chose. */
  onApprove?: (scope: 'once' | 'always') => void
  onDeny?: () => void
  /** Replaces the shield in the app tile. */
  icon?: ReactNode
  className?: string
}

const OUTCOME = {
  allowed: { label: 'Allowed once', icon: CircleCheck, tone: 'text-text-success' },
  always: { label: 'Always allowed', icon: CircleCheck, tone: 'text-text-success' },
  denied: { label: 'Denied', icon: Ban, tone: 'text-text-secondary' },
} as const

export function ApprovalRequest({
  title,
  overline,
  description,
  risk = 'low',
  warning,
  details,
  expiry,
  allowAlways = true,
  status,
  defaultStatus = 'pending',
  decidedAt,
  onApprove,
  onDeny,
  icon,
  className,
}: ApprovalRequestProps) {
  const [inner, setInner] = useState<ApprovalStatus>(defaultStatus)
  const current = status ?? inner
  const titleId = useId()
  const outcomeRef = useRef<HTMLParagraphElement>(null)
  const decided = useRef(false)
  const high = risk === 'high'

  useEffect(() => {
    if (decided.current && current !== 'pending') outcomeRef.current?.focus()
  }, [current])

  const decide = (next: Exclude<ApprovalStatus, 'pending'>) => {
    decided.current = true
    if (status === undefined) setInner(next)
    if (next === 'denied') onDeny?.()
    else onApprove?.(next === 'always' ? 'always' : 'once')
  }

  const Shield = high ? ShieldAlert : ShieldCheck
  const outcome = current === 'pending' ? null : OUTCOME[current]

  return (
    <article
      aria-labelledby={titleId}
      className={cn('flex flex-col gap-12px rounded-lg border border-border-default bg-surface-container p-container-md', className)}
    >
      <div className="flex items-start gap-12px">
        <span className="flex size-32px shrink-0 items-center justify-center rounded-md bg-surface-container-high text-icon-muted [&>svg]:size-16px" aria-hidden>
          {icon ?? <Shield />}
        </span>
        <div className="flex min-w-0px flex-1 flex-col gap-2px">
          {overline ? <p className="m-0px text-label-default font-medium text-text-secondary">{overline}</p> : null}
          <h3 id={titleId} className="m-0px text-title-default font-semibold text-text-primary">{title}</h3>
        </div>
        <Tag color={high ? 'error' : 'neutral'} className="shrink-0">{high ? 'High risk' : 'Low risk'}</Tag>
      </div>

      {description ? <p className="m-0px text-body-small text-text-secondary">{description}</p> : null}

      {high && warning ? (
        <p className="m-0px flex items-start gap-6px text-body-small font-medium text-text-error">
          <TriangleAlert className="mt-2px size-16px shrink-0" aria-hidden />
          {warning}
        </p>
      ) : null}

      {details?.length ? (
        <dl className="m-0px flex flex-col rounded-md bg-surface-container-high px-12px py-4px">
          {details.map((d) => (
            <div key={d.label} className="flex items-center justify-between gap-12px py-6px">
              <dt className="text-body-small text-text-secondary">{d.label}</dt>
              <dd className={cn('m-0px text-right text-text-primary', d.mono ? 'font-mono text-label-default' : 'text-body-small font-medium')}>{d.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {outcome ? (
        <p ref={outcomeRef} tabIndex={-1} role="status" className={cn('m-0px flex items-center gap-6px rounded-xs text-body-small font-medium outline-none focus-visible:focus-ring', outcome.tone)}>
          <outcome.icon className="size-16px shrink-0" aria-hidden />
          {outcome.label}
          {decidedAt ? ` · ${decidedAt}` : null}
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-8px">
          {expiry ? (
            <p className="m-0px flex items-center gap-4px text-label-default text-text-secondary">
              <Timer className="size-16px text-icon-muted" aria-hidden />
              {expiry}
            </p>
          ) : <span />}
          <div className="ml-auto flex flex-wrap items-center gap-8px">
            <Button size="sm" variant="secondary" onClick={() => decide('denied')}>Deny</Button>
            {allowAlways && !high ? <Button size="sm" variant="ghost" onClick={() => decide('always')}>Always allow</Button> : null}
            <Button size="sm" onClick={() => decide('allowed')}>Allow once</Button>
          </div>
        </div>
      )}
    </article>
  )
}
