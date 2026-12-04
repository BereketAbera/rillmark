"use client"

import * as React from 'react'
import { Button } from './button'
import { Textarea } from './textarea'
import { cn } from '../lib/rillmark-utils'

export type ChatComposerProps = Omit<React.ComponentProps<'form'>, 'onSubmit' | 'onChange'> & {
  value: string
  onValueChange: (value: string) => void
  onSend: (value: string) => void
  onStop?: () => void
  busy?: boolean
  disabled?: boolean
  label?: string
  sendLabel?: string
  stopLabel?: string
  hint?: string
  maxLength?: number
  placeholder?: string
}
/** Enter sends; Shift+Enter inserts a line. Composition and modifier keys retain native behavior. */
export function ChatComposer({ value, onValueChange, onSend, onStop, busy = false, disabled = false, label = 'Message', sendLabel = 'Send message', stopLabel = 'Stop response', hint = 'Enter to send · Shift+Enter for a new line', maxLength = 8000, placeholder, className, ...props }: ChatComposerProps) {
  const id = React.useId()
  const sendable = !disabled && !busy && value.trim().length > 0 && value.length <= maxLength
  return <form {...props} className={cn('grid min-w-0 gap-3 wrap-anywhere rounded-2xl border border-border bg-card p-3', className)} onSubmit={(event) => { event.preventDefault(); if (sendable) onSend(value.trim()) }}>
    <label htmlFor={id} className="sr-only">{label}</label>
    <Textarea id={id} value={value} disabled={disabled} maxLength={maxLength} placeholder={placeholder} aria-describedby={`${id}-hint`} onChange={(event) => onValueChange(event.target.value)} onKeyDown={(event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
        event.preventDefault()
        if (sendable) event.currentTarget.form?.requestSubmit()
      }
    }} />
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>
      {busy && onStop ? <Button type="button" variant="outline" onClick={onStop}>{stopLabel}</Button> : <Button type="submit" disabled={!sendable}>{sendLabel}</Button>}
    </div>
  </form>
}
