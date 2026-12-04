import type { ReactNode } from 'react'
import { CircleAlert, File, FileSpreadsheet, Image, LoaderCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// Attachment Chip (AI page, Figma v1.11): a file going with a message — in
// Prompt Input's `attachments` row before sending, and in the person's own
// message after. A tile with the file's kind, the name (end-truncated, the
// full name on hover), one line of meta, and Remove while it can still be
// removed.
//
// Why — a chip, not a link list, because an attachment is part of the message
// being written: it sits above the text it belongs to and leaves with Remove.
// Uploading shows a spinner and "Uploading…" in the meta line, and Error turns
// the meta line into the reason in text/error with an alert icon, so the state
// is in words, not only colour. Send waits for uploads in the app, not here.
// The chip is not itself a button: Remove is the only control, named for the
// file it removes.

export type AttachmentKind = 'file' | 'image' | 'sheet'

export interface AttachmentChipProps {
  /** File name: "may-sales.xlsx". */
  name: string
  /** One line under the name: "XLSX · 248 KB". Replaced while uploading or on error. */
  meta?: string
  /** Picks the icon. Default `file`. */
  kind?: AttachmentKind
  /** Replaces the kind icon. */
  icon?: ReactNode
  status?: 'ready' | 'uploading' | 'error'
  /** Plain-language reason, shown when `status="error"`: "Too large — 25 MB max". */
  errorMessage?: string
  /** Shows Remove. */
  onRemove?: () => void
  className?: string
}

const KIND = { file: File, image: Image, sheet: FileSpreadsheet } as const

export function AttachmentChip({ name, meta, kind = 'file', icon, status = 'ready', errorMessage = 'Couldn’t upload', onRemove, className }: AttachmentChipProps) {
  const Icon = KIND[kind]
  const error = status === 'error'
  return (
    <div
      className={cn(
        'flex w-[220px] max-w-full items-center gap-10px rounded-md border bg-surface-container p-6px pr-8px',
        error ? 'border-semantic-error' : 'border-border-default',
        className,
      )}
      aria-busy={status === 'uploading' || undefined}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-32px shrink-0 items-center justify-center rounded-sm [&>svg]:size-16px',
          error ? 'bg-semantic-error-surface text-semantic-error-foreground' : 'bg-surface-container-high text-icon-muted',
        )}
      >
        {error ? <CircleAlert /> : status === 'uploading' ? <LoaderCircle className="animate-spin" /> : (icon ?? <Icon />)}
      </span>
      <span className="flex min-w-0px flex-1 flex-col">
        <span className="truncate text-body-small font-medium text-text-primary" title={name}>{name}</span>
        <span className={cn('truncate text-label-default', error ? 'text-text-error' : 'text-text-secondary')} role={error ? 'alert' : undefined}>
          {error ? errorMessage : status === 'uploading' ? 'Uploading…' : meta}
        </span>
      </span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="relative flex size-20px shrink-0 items-center justify-center rounded-xs text-icon-muted outline-none transition-colors after:absolute after:left-1/2 after:top-1/2 after:size-24px after:-translate-x-1/2 after:-translate-y-1/2 hover:text-text-primary focus-visible:focus-ring"
        >
          <X className="size-16px" />
        </button>
      ) : null}
    </div>
  )
}
