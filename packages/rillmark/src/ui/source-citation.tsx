import * as React from 'react'
import { cn } from '../lib/rillmark-utils'

export type SourceCitationProps = React.ComponentProps<'a'> & { source: string; version?: string }
/** A real source link; the application owns URL validation and source access. */
export function SourceCitation({ source, version, children, className, ...props }: SourceCitationProps) {
  return <a data-slot="source-citation" className={cn('inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground underline decoration-border underline-offset-4 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)} {...props}>
    <span className="truncate">{children ?? source}</span>{version && <span className="max-w-[40%] shrink-0 truncate text-xs text-muted-foreground">v{version}</span>}
  </a>
}
