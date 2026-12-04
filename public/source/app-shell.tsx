"use client"

import * as React from 'react'
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { cn } from '../lib/rillmark-utils'
import { Button } from './button'
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetTrigger } from './sheet'

const NavigationContext = React.createContext({ collapsed: false, close: () => {} })
export interface AppShellProps extends React.ComponentProps<'div'> {
  brand: React.ReactNode
  navigation: React.ReactNode
  header?: React.ReactNode
  sidebarFooter?: React.ReactNode
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
  /** Use div when embedding inside an existing main landmark. */
  contentAs?: 'main' | 'div'
  mainId?: string
  labels?: Partial<{ navigation: string; open: string; close: string; collapse: string; expand: string; skip: string; description: string }>
}
const defaultLabels = { navigation: 'Workspace navigation', open: 'Open workspace navigation', close: 'Close workspace navigation', collapse: 'Collapse sidebar', expand: 'Expand sidebar', skip: 'Skip to workspace content', description: 'Choose a workspace view.' }

export function AppShell({ brand, navigation, header, sidebarFooter, children, collapsed: controlledCollapsed, defaultCollapsed = false,
  onCollapsedChange, mobileOpen: controlledOpen, onMobileOpenChange, contentAs: Content = 'main', mainId, labels: customLabels, className, ref, ...props }: AppShellProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const sidebarRef = React.useRef<HTMLElement>(null)
  const desktop = React.useRef(false)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const id = React.useId()
  const contentId = mainId ?? `workspace-${id}`
  const labels = { ...defaultLabels, ...customLabels }
  const [localCollapsed, setCollapsed] = React.useState(defaultCollapsed)
  const [localOpen, setOpen] = React.useState(false)
  const collapsed = controlledCollapsed ?? localCollapsed
  const open = controlledOpen ?? localOpen
  const changeOpen = React.useCallback((value: boolean) => { if (controlledOpen === undefined) setOpen(value); onMobileOpenChange?.(value) }, [controlledOpen, onMobileOpenChange])
  // Match the container breakpoint, including embedded previews and resized panels.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new ResizeObserver(() => {
      desktop.current = Boolean(sidebarRef.current && getComputedStyle(sidebarRef.current).display !== 'none')
      if (desktop.current && open) changeOpen(false)
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [changeOpen, open])
  return <div {...props} ref={rootRef} className={cn('@container/shell relative isolate min-h-[40rem] min-w-0 bg-background text-foreground', className)} data-slot="app-shell" data-collapsed={collapsed}>
    <a href={`#${contentId}`} onClick={event => { event.preventDefault(); document.getElementById(contentId)?.focus() }} className="sr-only z-50 rounded-xl bg-primary p-3 text-primary-foreground focus:not-sr-only focus:absolute focus:start-3 focus:top-3">{labels.skip}</a>
    <div className="grid min-h-[inherit] min-w-0 @min-[48rem]/shell:grid-cols-[auto_minmax(0,1fr)]"><aside ref={sidebarRef} className={cn('hidden flex-col border-e border-border bg-card p-3 @min-[48rem]/shell:flex', collapsed ? 'w-20' : 'w-64')}>
      <div className="flex min-h-16 min-w-0 items-center overflow-hidden px-2">{brand}</div>
      <NavigationContext.Provider value={{ collapsed, close: () => {} }}><nav aria-label={labels.navigation} className="mt-5 flex-1 space-y-1">{navigation}</nav></NavigationContext.Provider>
      {sidebarFooter && !collapsed && <div className="mt-6 border-t border-border pt-4">{sidebarFooter}</div>}
      <Button variant="ghost" className="mt-4 justify-start px-3" aria-label={collapsed ? labels.expand : labels.collapse} aria-expanded={!collapsed} onClick={() => { const value = !collapsed; if (controlledCollapsed === undefined) setCollapsed(value); onCollapsedChange?.(value) }}>{collapsed ? <PanelLeftOpen aria-hidden="true"/> : <PanelLeftClose aria-hidden="true"/>}{!collapsed && <span>{labels.collapse}</span>}</Button>
    </aside>
    <div className="min-w-0"><header className="flex min-h-20 flex-wrap items-center gap-3 border-b border-border bg-card/60 px-4 py-3 sm:px-7">
      <Sheet open={open} onOpenChange={changeOpen}><SheetTrigger asChild><Button variant="outline" className="px-3 @min-[48rem]/shell:hidden" aria-label={labels.open}><Menu aria-hidden="true"/></Button></SheetTrigger><SheetContent side="start" onCloseAutoFocus={event => { if (desktop.current) { event.preventDefault(); document.getElementById(contentId)?.focus() } }} dir={props.dir} closeLabel={labels.close} className="w-80"><SheetTitle>{labels.navigation}</SheetTitle><SheetDescription>{labels.description}</SheetDescription><div className="py-2">{brand}</div><NavigationContext.Provider value={{ collapsed: false, close: () => changeOpen(false) }}><nav aria-label={labels.navigation} className="space-y-1">{navigation}</nav></NavigationContext.Provider>{sidebarFooter && <div className="mt-auto border-t border-border pt-4">{sidebarFooter}</div>}</SheetContent></Sheet>
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">{header}</div>
    </header><Content id={contentId} tabIndex={-1} className="min-w-0 p-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-7">{children}</Content></div></div>
  </div>
}

export interface AppShellNavItemProps extends Omit<React.ComponentProps<'a'>, 'children'> {
  label: string
  icon?: React.ReactNode
  active?: boolean
}
export function AppShellNavItem({ label, icon, active = false, className, onClick, ...props }: AppShellNavItemProps) {
  const { collapsed, close } = React.useContext(NavigationContext)
  return <a {...props} aria-current={active ? 'page' : undefined} title={collapsed ? label : undefined} className={cn('flex min-h-11 min-w-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring', active ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground', className)} onClick={event => { onClick?.(event); if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && props.target !== '_blank') close() }}><span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center [&_svg]:size-5">{icon ?? label.slice(0, 1)}</span><span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span></a>
}
