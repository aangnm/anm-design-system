import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronLeft, ChevronRight, Copy, RefreshCw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { IconButton } from '@/components/IconButton'
import { cn } from '@/lib/utils'

// Message Actions (AI page, Figma v1.11): the quiet row under an assistant
// answer — Copy, Regenerate, Good / Bad answer, and a Branch Switcher when the
// answer has been regenerated. It goes in Chat Message's `actions` slot, which
// shows it only once the answer has settled.
//
// Why — the actions are Ghost Icon Buttons at SM so they never compete with
// the answer; each has a name in words (aria-label), and the two ratings are
// toggle buttons (aria-pressed) that fill their icon when chosen, so the state
// is shape as well as colour. Copy confirms in place (the icon turns to a
// check and "Copied" is announced) rather than with a Toast, because the
// person's eyes are already on the button. Regenerate keeps the earlier
// answer: the Branch Switcher ("2 / 3") steps between them, so nothing is lost.

export type MessageFeedback = 'good' | 'bad' | null

export interface MessageActionsProps {
  /** Text Copy puts on the clipboard. Omit to hide Copy. */
  copyText?: string
  /** Called after a successful copy. */
  onCopy?: () => void
  /** Shows Regenerate. */
  onRegenerate?: () => void
  /** Controlled rating. Leave unset to let the row track it. */
  feedback?: MessageFeedback
  defaultFeedback?: MessageFeedback
  /** Shows Good answer / Bad answer; called with the new value (null when cleared). */
  onFeedback?: (value: MessageFeedback) => void
  /** A Branch Switcher, shown first in the row. */
  branch?: ReactNode
  /** More actions after the built-in ones. */
  children?: ReactNode
  className?: string
}

export function MessageActions({
  copyText,
  onCopy,
  onRegenerate,
  feedback,
  defaultFeedback = null,
  onFeedback,
  branch,
  children,
  className,
}: MessageActionsProps) {
  const [inner, setInner] = useState<MessageFeedback>(defaultFeedback)
  const rating = feedback !== undefined ? feedback : inner
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    if (copyText === undefined) return
    try {
      await navigator.clipboard.writeText(copyText)
      setCopied(true)
      onCopy?.()
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const rate = (value: Exclude<MessageFeedback, null>) => {
    const next = rating === value ? null : value
    if (feedback === undefined) setInner(next)
    onFeedback?.(next)
  }

  return (
    <div role="group" aria-label="Answer actions" className={cn('flex items-center gap-2px', className)}>
      {branch ? <div className="mr-4px flex items-center">{branch}</div> : null}
      {copyText !== undefined ? (
        <IconButton variant="ghost" size="sm" icon={copied ? <Check /> : <Copy />} aria-label={copied ? 'Copied' : 'Copy answer'} onClick={copy} />
      ) : null}
      {onRegenerate ? <IconButton variant="ghost" size="sm" icon={<RefreshCw />} aria-label="Regenerate" onClick={onRegenerate} /> : null}
      {onFeedback || feedback !== undefined || defaultFeedback !== null ? (
        <>
          <IconButton
            variant="ghost"
            size="sm"
            icon={<ThumbsUp className={cn(rating === 'good' && 'fill-current')} />}
            aria-label="Good answer"
            aria-pressed={rating === 'good'}
            className={cn(rating === 'good' && 'text-text-primary')}
            onClick={() => rate('good')}
          />
          <IconButton
            variant="ghost"
            size="sm"
            icon={<ThumbsDown className={cn(rating === 'bad' && 'fill-current')} />}
            aria-label="Bad answer"
            aria-pressed={rating === 'bad'}
            className={cn(rating === 'bad' && 'text-text-primary')}
            onClick={() => rate('bad')}
          />
        </>
      ) : null}
      {children}
      <span className="sr-only" aria-live="polite">{copied ? 'Copied to the clipboard' : ''}</span>
    </div>
  )
}

export interface BranchSwitcherProps {
  /** Which version is shown, from 0. */
  index: number
  /** How many versions there are. Hidden below 2. */
  count: number
  onChange: (index: number) => void
  /** What the versions are, for the button names: "answer" → "Previous answer". */
  noun?: string
  className?: string
}

// Branch Switcher: steps between the versions of an answer (or an edited
// prompt). Previous is disabled on the first, Next on the last; the position
// reads "2 / 3" and is announced as "Answer 2 of 3".
export function BranchSwitcher({ index, count, onChange, noun = 'answer', className }: BranchSwitcherProps) {
  if (count < 2) return null
  const Noun = noun.charAt(0).toUpperCase() + noun.slice(1)
  return (
    <div role="group" aria-label={`${Noun} versions`} className={cn('flex items-center gap-2px', className)}>
      <IconButton variant="ghost" size="sm" icon={<ChevronLeft />} aria-label={`Previous ${noun}`} disabled={index <= 0} onClick={() => onChange(index - 1)} />
      <span className="min-w-[3ch] text-center text-label-default tabular-nums text-text-secondary" aria-live="polite">
        <span aria-hidden>{index + 1} / {count}</span>
        <span className="sr-only">{Noun} {index + 1} of {count}</span>
      </span>
      <IconButton variant="ghost" size="sm" icon={<ChevronRight />} aria-label={`Next ${noun}`} disabled={index >= count - 1} onClick={() => onChange(index + 1)} />
    </div>
  )
}
