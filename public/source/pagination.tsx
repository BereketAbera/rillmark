"use client"
import * as React from 'react'
import { Button } from './button'
import { cn } from '../lib/rillmark-utils'
export type PaginationLabels = { previous: string; next: string; page: (current: number, total: number) => React.ReactNode }
const defaultLabels: PaginationLabels = { previous: 'Previous', next: 'Next', page: (current, total) => <>Page <strong className="font-medium text-foreground">{current}</strong> of {total}</> }
export interface PaginationProps extends Omit<React.ComponentProps<'nav'>, 'onChange'> { page: number; pageCount: number; onPageChange: (page: number) => void; labels?: Partial<PaginationLabels> }
export function Pagination({ page, pageCount, onPageChange, labels, className, ...props }: PaginationProps) {
  const copy = { ...defaultLabels, ...labels }
  const total = Number.isFinite(pageCount) ? Math.max(1, Math.floor(pageCount)) : 1
  const current = Number.isFinite(page) ? Math.min(total, Math.max(1, Math.floor(page))) : 1
  return <nav aria-label="Pagination" className={cn('@container/pagination min-w-0', className)} {...props}><div className="grid grid-cols-2 items-stretch gap-3 @min-[24rem]/pagination:grid-cols-[auto_1fr_auto]">
    <Button variant="outline" disabled={current <= 1} onClick={() => onPageChange(current - 1)}><span aria-hidden="true" className="rtl:rotate-180">←</span>{copy.previous}</Button>
    <span className="col-span-2 row-start-2 self-center text-center text-sm text-muted-foreground wrap-anywhere @min-[24rem]/pagination:col-span-1 @min-[24rem]/pagination:col-start-2 @min-[24rem]/pagination:row-start-1" aria-live="polite">{copy.page(current, total)}</span>
    <Button variant="outline" disabled={current >= total} onClick={() => onPageChange(current + 1)}>{copy.next}<span aria-hidden="true" className="rtl:rotate-180">→</span></Button>
  </div></nav>
}
