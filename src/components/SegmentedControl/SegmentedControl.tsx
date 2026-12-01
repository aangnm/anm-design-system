import { moveFocus } from '@/lib/rovingFocus'
import { cn } from '@/lib/utils'

// Mirrors the Segmented Control component (Core page): a mutually exclusive
// view/scope switch (e.g. Day/Week/Month). Why (from Figma) — the active
// segment is raised on surface/page over a surface/container-high track,
// deliberately not an underline (that's Tabs' job): Tabs switches view,
// Segmented Control switches scope within one view. Data-driven — Figma
// models exactly 3 fixed segments, but "use for 2-4 options" per the
// description means the real contract is a list, not a fixed arity.

export interface SegmentedControlOption {
  label: string
  value: string
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[]
  value: string
  onChange: (value: string) => void
  className?: string
}

export function SegmentedControl({ options, value, onChange, className }: SegmentedControlProps) {
  return (
    <div
      role="radiogroup"
      className={cn('inline-flex items-center gap-2px rounded-md bg-surface-container-high p-2px', className)}
      onKeyDown={(e) => {
        // A radio group: arrows move the selection with the focus.
        const to = moveFocus(e, '[role="radio"]', 'both')
        if (to?.dataset.value) onChange(to.dataset.value)
      }}
    >
      {options.map((option, i) => {
        const active = option.value === value
        const stop = active || (i === 0 && !options.some((o) => o.value === value))
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-value={option.value}
            tabIndex={stop ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-sm px-12px py-6px text-text-xs font-medium leading-5 outline-none transition-colors focus-visible:focus-ring',
              active ? 'bg-surface-page text-text-primary' : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
