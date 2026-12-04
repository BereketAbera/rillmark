"use client"

import * as React from "react"
import { Dialog as DialogPrimitive, Direction } from "radix-ui"
import { X } from "lucide-react"
import { cn } from "../lib/rillmark-utils"

export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

export type SheetContentProps = React.ComponentProps<typeof DialogPrimitive.Content> & { side?: "left" | "right" | "start" | "end"; closeLabel?: string }

export function SheetContent({ side = "right", closeLabel = "Close panel", dir: direction, className, children, ...props }: SheetContentProps) {
  const dir = Direction.useDirection(direction === 'rtl' || direction === 'ltr' ? direction : undefined)
  return <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] motion-safe:data-[state=open]:animate-rm-enter motion-safe:data-[state=closed]:animate-rm-exit" />
    <DialogPrimitive.Content dir={direction ?? dir} className={cn("fixed inset-y-0 z-50 flex w-[min(28rem,calc(100%-1rem))] flex-col gap-5 overflow-y-auto wrap-anywhere border-border bg-popover p-6 text-popover-foreground shadow-(--shadow-overlay) outline-none motion-safe:data-[state=open]:animate-rm-enter motion-safe:data-[state=closed]:animate-rm-exit", { right: "right-0 rounded-l-2xl border-l", left: "left-0 rounded-r-2xl border-r", start: "start-0 rounded-e-2xl border-e", end: "end-0 rounded-s-2xl border-s" }[side], className)} {...props}>
      {children}
      <DialogPrimitive.Close aria-label={closeLabel} className="absolute end-2 top-2 inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"><X aria-hidden="true" size={18} /></DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
}

export function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("space-y-2 pe-8", className)} {...props} />
}

export function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mt-auto flex flex-col gap-2 pt-6 sm:flex-row sm:justify-end", className)} {...props} />
}

export function SheetTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn("text-xl font-semibold tracking-tight", className)} {...props} />
}

export function SheetDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn("text-sm leading-relaxed text-muted-foreground", className)} {...props} />
}
