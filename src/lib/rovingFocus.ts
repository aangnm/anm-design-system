import type { KeyboardEvent } from 'react'

// Arrow-key focus for composite widgets (Tabs, Segmented Control, Menu):
// one Tab stop for the group, arrows move inside it (WAI-ARIA APG). Returns
// the element it focused, or null when the key is not one it handles.
// `horizontal` answers Left / Right, `vertical` Up / Down, `both` all four
// (a radio group); every mode takes Home / End and wraps at the ends.
export function moveFocus(
  e: KeyboardEvent<HTMLElement>,
  selector: string,
  orientation: 'horizontal' | 'vertical' | 'both',
): HTMLElement | null {
  const prev = orientation === 'horizontal' ? ['ArrowLeft'] : orientation === 'vertical' ? ['ArrowUp'] : ['ArrowLeft', 'ArrowUp']
  const next = orientation === 'horizontal' ? ['ArrowRight'] : orientation === 'vertical' ? ['ArrowDown'] : ['ArrowRight', 'ArrowDown']
  if (![...prev, ...next, 'Home', 'End'].includes(e.key)) return null
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
  )
  if (!items.length) return null
  const at = items.indexOf(document.activeElement as HTMLElement)
  const to =
    e.key === 'Home' ? 0
    : e.key === 'End' ? items.length - 1
    : next.includes(e.key) ? (at + 1) % items.length
    : (at - 1 + items.length) % items.length
  e.preventDefault()
  items[to].focus()
  return items[to]
}
