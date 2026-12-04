import * as React from 'react'
import { cn } from '../lib/rillmark-utils'
export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('min-w-0 wrap-anywhere rounded-2xl rounded-tr-(--radius-corner) border border-border bg-card text-card-foreground shadow-(--shadow-card)', className)} {...props}/>
}
export function CardHeader({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('flex flex-col gap-1.5 p-5', className)} {...props}/> }
export interface CardTitleProps extends React.ComponentProps<'h3'> { as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' }
export function CardTitle({ as: Heading = 'h3', className, ...props }: CardTitleProps) { return <Heading className={cn('text-lg font-semibold tracking-tight', className)} {...props}/> }
export function CardDescription({ className, ...props }: React.ComponentProps<'p'>) { return <p className={cn('text-sm leading-relaxed text-muted-foreground', className)} {...props}/> }
export function CardContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('p-5 pt-0', className)} {...props}/> }
export function CardFooter({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('flex flex-wrap items-center gap-3 border-t border-border p-5', className)} {...props}/> }
