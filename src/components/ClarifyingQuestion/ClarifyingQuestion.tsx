import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, CircleCheck, MessageCircleQuestion } from 'lucide-react'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Kbd } from '@/components/Kbd'
import { cn } from '@/lib/utils'

// Clarifying Question (AI page, Figma v1.8): the agent stops to ask before it
// guesses — the question, the context that made it ask, up to four numbered
// answers and a field for another one. Once answered, it folds to the choice
// and who made it. Each answer mirrors the Answer Option sub-component.
//
// Why — an agent that guesses on an ambiguous instruction does the wrong work
// quickly; asking costs one click when the answers are ready-made. The context
// line says what is ambiguous, so the person can answer without scrolling
// back. Answers are a radio group: arrow keys move, and keys 1–4 pick from
// anywhere in the card except the text field. Skip is always there so the
// question never blocks, and Continue is the only Primary. Selected adds a
// check and a stronger border, not only a tint.

export interface ClarifyingOption {
  label: string
  /** What choosing it means: "$128,450.00, duplicate charges removed". */
  hint?: string
}

export interface ClarifyingAnswer {
  /** Index of the chosen option, or undefined for a typed answer. */
  index?: number
  /** The option's label, or what was typed. */
  text: string
}

export interface ClarifyingQuestionProps {
  question: string
  /** Why the agent is asking: what is ambiguous. */
  context?: string
  /** Above the question. Default "Agent needs an answer". */
  overline?: string
  /** Up to four ready-made answers, picked with keys 1–4. */
  options: ClarifyingOption[]
  /** Show the field for another answer. Default true. */
  allowOther?: boolean
  otherPlaceholder?: string
  /** Controlled answer. `null` keeps the question open. */
  answer?: ClarifyingAnswer | null
  defaultAnswer?: ClarifyingAnswer | null
  onAnswer?: (answer: ClarifyingAnswer) => void
  /** Shows Skip. */
  onSkip?: () => void
  /** Under the answer once given: "Answered by Laura Romero · 9:44 AM". */
  answeredNote?: string
  className?: string
}

export function ClarifyingQuestion({
  question,
  context,
  overline = 'Agent needs an answer',
  options,
  allowOther = true,
  otherPlaceholder = 'Or type another answer',
  answer,
  defaultAnswer = null,
  onAnswer,
  onSkip,
  answeredNote,
  className,
}: ClarifyingQuestionProps) {
  const opts = options.slice(0, 4)
  const [inner, setInner] = useState<ClarifyingAnswer | null>(defaultAnswer)
  const current = answer !== undefined ? answer : inner
  const [selected, setSelected] = useState<number>(-1)
  const [other, setOther] = useState('')
  const titleId = useId()
  const radios = useRef<(HTMLButtonElement | null)[]>([])

  const submit = () => {
    const next: ClarifyingAnswer | null = other.trim() ? { text: other.trim() } : selected >= 0 ? { index: selected, text: opts[selected].label } : null
    if (!next) return
    if (answer === undefined) setInner(next)
    onAnswer?.(next)
  }

  const pick = (i: number, focus = false) => {
    setSelected(i)
    setOther('')
    if (focus) radios.current[i]?.focus()
  }

  const onCardKey = (e: KeyboardEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return
    const n = Number(e.key)
    if (Number.isInteger(n) && n >= 1 && n <= opts.length) {
      e.preventDefault()
      pick(n - 1, true)
    }
  }

  const onRadioKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (step) {
      e.preventDefault()
      pick((i + step + opts.length) % opts.length, true)
    }
  }

  if (current) {
    return (
      <article aria-labelledby={titleId} className={cn('flex flex-col gap-16px rounded-lg border border-border-default bg-surface-container p-container-md', className)}>
        <Header overline={overline.replace(/ needs an answer$/, ' asked')} />
        <QuestionText id={titleId} question={question} context={context} />
        <div className="flex items-center justify-between gap-12px">
          <div className="flex min-w-0px items-start gap-8px">
            <CircleCheck className="mt-2px size-16px shrink-0 text-text-success" aria-hidden />
            <div className="flex min-w-0px flex-col gap-2px">
              <p className="m-0px text-body-small font-medium text-text-primary"><span className="sr-only">Answer: </span>{current.text}</p>
              {answeredNote ? <p className="m-0px text-label-default text-text-secondary">{answeredNote}</p> : null}
            </div>
          </div>
          {answer === undefined ? (
            <Button size="sm" variant="ghost" onClick={() => { setInner(null); setSelected(current.index ?? -1); setOther(current.index === undefined ? current.text : '') }}>
              Change
            </Button>
          ) : null}
        </div>
      </article>
    )
  }

  const ready = selected >= 0 || other.trim().length > 0
  const focusIndex = selected >= 0 ? selected : 0

  return (
    <article aria-labelledby={titleId} onKeyDown={onCardKey} className={cn('flex flex-col gap-16px rounded-lg border border-border-default bg-surface-container p-container-md', className)}>
      <Header overline={overline} />
      <QuestionText id={titleId} question={question} context={context} />
      <div role="radiogroup" aria-labelledby={titleId} className="flex flex-col gap-8px">
        {opts.map((o, i) => {
          const on = selected === i
          return (
            <button
              key={o.label}
              ref={(el) => { radios.current[i] = el }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={i === focusIndex ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => onRadioKey(e, i)}
              className={cn(
                'flex w-full items-center gap-12px rounded-md border px-12px py-10px text-left outline-none focus-visible:focus-ring',
                on ? 'border-border-emphasis bg-surface-container-high' : 'border-border-subtle bg-surface-container hover:bg-interactive-default',
              )}
            >
              <Kbd aria-hidden>{i + 1}</Kbd>
              <span className="flex min-w-0px flex-1 flex-col gap-2px">
                <span className="text-body-small font-medium text-text-primary">{o.label}</span>
                {o.hint ? <span className="text-label-default text-text-secondary">{o.hint}</span> : null}
              </span>
              {on ? <Check className="size-16px shrink-0 text-icon-default" aria-hidden /> : null}
            </button>
          )
        })}
      </div>
      {allowOther ? (
        <Input
          value={other}
          onChange={(e) => { setOther(e.target.value); if (e.target.value) setSelected(-1) }}
          onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
          placeholder={otherPlaceholder}
          aria-label="Another answer"
        />
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-8px">
        <p className="m-0px text-label-default text-text-secondary" aria-hidden>Press 1–{opts.length} to choose</p>
        <div className="ml-auto flex items-center gap-8px">
          {onSkip ? <Button size="sm" variant="ghost" onClick={onSkip}>Skip</Button> : null}
          <Button size="sm" onClick={submit} disabled={!ready}>Continue</Button>
        </div>
      </div>
    </article>
  )
}

function Header({ overline }: { overline: string }) {
  return (
    <p className="m-0px flex items-center gap-8px text-label-default font-medium text-text-secondary">
      <MessageCircleQuestion className="size-16px shrink-0 text-icon-muted" aria-hidden />
      {overline}
    </p>
  )
}

function QuestionText({ id, question, context }: { id: string; question: string; context?: string }) {
  return (
    <div className="flex flex-col gap-4px">
      <h3 id={id} className="m-0px text-title-default font-semibold text-text-primary">{question}</h3>
      {context ? <p className="m-0px text-body-small text-text-secondary">{context}</p> : null}
    </div>
  )
}
