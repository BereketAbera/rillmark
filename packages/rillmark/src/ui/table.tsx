import * as React from 'react'
import { cn } from '../lib/rillmark-utils'
export interface TableProps extends React.ComponentProps<'table'> { containerLabel?: string }
export function Table({ className, containerLabel = 'Scrollable table', ...props }: TableProps) { return <div role="region" aria-label={containerLabel} tabIndex={0} className="w-full overflow-x-auto rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><table className={cn('w-full caption-bottom text-start text-sm', className)} {...props}/></div> }
export function TableHeader({ className, ...props }: React.ComponentProps<'tbody'>) { return <thead className={cn('border-b border-border bg-muted/60', className)} {...props}/> }
export function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) { return <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props}/> }
export function TableFooter({ className, ...props }: React.ComponentProps<'tbody'>) { return <tfoot className={cn('border-t border-border bg-muted font-medium', className)} {...props}/> }
export function TableRow({ className, ...props }: React.ComponentProps<'tr'>) { return <tr className={cn('border-b border-border transition-colors hover:bg-muted/50 data-[selected=true]:bg-secondary motion-reduce:transition-none', className)} {...props}/> }
export function TableHead({ className, scope = 'col', ...props }: React.ComponentProps<'th'>) { return <th scope={scope} className={cn('h-11 whitespace-nowrap px-4 text-start text-xs font-medium text-muted-foreground', className)} {...props}/> }
export function TableCell({ className, ...props }: React.ComponentProps<'td'>) { return <td className={cn('px-4 py-4 align-middle', className)} {...props}/> }
export function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) { return <caption className={cn('p-4 text-start text-sm text-muted-foreground', className)} {...props}/> }
