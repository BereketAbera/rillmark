import * as React from 'react'
import { cn } from '../lib/rillmark-utils'

export type ToolCallState = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'blocked'
const labels: Record<ToolCallState, string> = { pending: 'Pending', running: 'Running', completed: 'Completed', failed: 'Failed', cancelled: 'Cancelled', blocked: 'Needs attention' }
export type ToolCallProps = Omit<React.ComponentProps<'details'>, 'title'> & { title: React.ReactNode; state: ToolCallState; statusLabel?: string }
/** Native disclosure for structured tool activity. Pass human-readable, redacted details. */
export function ToolCall({ title, state, statusLabel, className, children, ...props }: ToolCallProps) {
  return <details data-slot="tool-call" data-state={state} className={cn('min-w-0 wrap-anywhere rounded-xl border border-border bg-card text-sm', className)} {...props}>
    <summary className="min-h-11 cursor-pointer rounded-xl px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="font-medium">{title}</span><span className="ms-3 text-xs text-muted-foreground">{statusLabel ?? labels[state]}</span></summary>
    <div className="min-w-0 border-t border-border p-4 wrap-anywhere">{children}</div>
  </details>
}
