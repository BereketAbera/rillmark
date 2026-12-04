import * as React from 'react'
import { cn } from '../lib/rillmark-utils'
export interface AlertProps extends React.ComponentProps<'div'> { variant?: 'soft' | 'accent' | 'danger' }
export function Alert({ className, variant = 'soft', role, ...props }: AlertProps) {
  return <div role={role ?? (variant === 'danger' ? 'alert' : 'status')} className={cn('min-w-0 wrap-anywhere rounded-xl rounded-tr-(--radius-corner) border p-4 text-sm', { soft: 'border-primary/25 bg-secondary text-secondary-foreground', accent: 'border-accent-foreground/25 bg-accent text-accent-foreground', danger: 'border-destructive/30 bg-destructive/10 text-destructive' }[variant], className)} {...props}/>
}
export function AlertTitle({ className, ...props }: React.ComponentProps<'h3'>) { return <h3 className={cn('mb-1 font-semibold', className)} {...props}/> }
export function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('leading-relaxed [&_a]:underline [&_a]:underline-offset-4', className)} {...props}/> }
