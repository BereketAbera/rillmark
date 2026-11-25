import * as React from 'react'
import { cn } from '../lib/rillmark-utils'

/** A named transcript. Announce turn status separately to avoid reading every streamed token. */
export function Conversation({ className, ...props }: React.ComponentProps<'ol'>) {
  return <ol aria-label="Conversation" data-slot="conversation" className={cn('m-0 grid list-none gap-6 p-0', className)} {...props} />
}
export type MessageProps = React.ComponentProps<'li'> & { author: string; role?: never; tone?: 'user' | 'assistant' }
export function Message({ author, tone = 'assistant', className, children, ...props }: MessageProps) {
  return <li data-slot="message" data-tone={tone} className={cn('min-w-0 rounded-xl border border-border bg-card p-4 text-foreground', tone === 'user' && 'bg-muted', className)} {...props}>
    <p className="mb-2 text-xs font-semibold text-muted-foreground">{author}</p>
    <div className="min-w-0 text-sm leading-relaxed wrap-anywhere">{children}</div>
  </li>
}
