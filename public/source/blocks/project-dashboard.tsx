"use client"

import * as React from 'react'
import { NativeSelect } from '../ui/select'
import { Archive, ArrowUpRight, CircleCheck, Download, FolderKanban, LayoutDashboard, MoreHorizontal, Plus, Waves } from 'lucide-react'
import { AppShell, AppShellNavItem } from '../ui/app-shell'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { DataTable, type DataTableColumn } from '../ui/data-table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../ui/dropdown-menu'
import { Field } from '../ui/field'
import { Input } from '../ui/input'
import { Progress } from '../ui/progress'
import { encodeCsv } from '../lib/csv'

export interface DashboardProject {
  id: string
  name: string
  client: string
  owner: string
  status: 'active' | 'paused' | 'complete'
  progress: number
  budget: number
  archived?: boolean
}
export interface ProjectDashboardProps extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  /** Controlled records. Persist and update them in onProjectsChange; reject to keep the form open. */
  projects?: DashboardProject[]
  defaultProjects?: DashboardProject[]
  onProjectsChange?: (projects: DashboardProject[]) => void | Promise<void>
  workspaceName?: string
  currency?: string
  locale?: string
  contentAs?: 'main' | 'div'
}
const statusNames = { active: 'In progress', paused: 'On hold', complete: 'Complete' }
const blankProject = (): DashboardProject => ({ id: '', name: '', client: '', owner: '', status: 'active', progress: 0, budget: 0 })

/** A free MIT dashboard block. Persistence, authorization and conflict handling belong to the application. */
export function ProjectDashboard({ projects: controlled, defaultProjects = [], onProjectsChange, workspaceName = 'Estuary studio', currency = 'USD', locale = 'en-US', contentAs, ...props }: ProjectDashboardProps) {
  const [local, setLocal] = React.useState(defaultProjects)
  const projects = controlled ?? local
  const [view, setView] = React.useState<'overview' | 'projects' | 'archive'>('overview')
  const [editor, setEditor] = React.useState<DashboardProject | null>(null)
  const [pending, setPending] = React.useState(false)
  const lock = React.useRef(false)
  const [error, setError] = React.useState('')
  const [notice, setNotice] = React.useState('')
  const [undoIds, setUndoIds] = React.useState<string[]>([])
  const newButton = React.useRef<HTMLButtonElement>(null)
  const menuLaunchingDialog = React.useRef(false)
  const returnFocus = React.useRef<HTMLElement | null>(null)
  const instance = React.useId()
  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }), [locale, currency])
  const active = projects.filter(project => !project.archived)
  const visible = projects.filter(project => view === 'archive' ? project.archived : !project.archived)
  const completed = active.filter(project => project.status === 'complete').length
  const average = active.length ? Math.round(active.reduce((sum, project) => sum + project.progress, 0) / active.length) : 0
  const readonly = controlled !== undefined && !onProjectsChange

  async function commit(next: DashboardProject[], message: string): Promise<boolean> {
    if (lock.current || readonly) return false
    lock.current = true; setPending(true); setError('')
    try {
      await onProjectsChange?.(next)
      if (controlled === undefined) setLocal(next)
      setNotice(message)
      return true
    } catch { setError('Changes could not be saved. Your entries are still here; try again.'); return false }
    finally { lock.current = false; setPending(false) }
  }
  function edit(project: DashboardProject | null) {
    setError('')
    menuLaunchingDialog.current = Boolean(project)
    returnFocus.current = project ? document.getElementById(`${instance}-${project.id}`) : newButton.current
    setEditor(project ? { ...project } : blankProject())
  }
  async function archive(ids: string[]) {
    const changed = ids.filter(id => projects.some(project => project.id === id && !project.archived))
    const saved = await commit(projects.map(project => changed.includes(project.id) ? { ...project, archived: true } : project), `${changed.length} project${changed.length === 1 ? '' : 's'} archived.`)
    if (saved) setUndoIds(changed)
    return saved
  }
  function exportRows() {
    const csv = encodeCsv([['Project', 'Client', 'Owner', 'Status', 'Progress', `Budget (${currency})`], ...visible.map(project => [project.name, project.client, project.owner, statusNames[project.status], project.progress, project.budget])])
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = 'projects.csv'; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice(`${visible.length} projects exported.`)
  }
  const columns: DataTableColumn<DashboardProject>[] = [
    { id: 'name', header: 'Project', accessor: project => project.name, hideable: false, cell: project => <div className="min-w-44"><p className="font-medium text-foreground">{project.name}</p><p className="mt-1 text-xs text-muted-foreground">{project.client}</p></div> },
    { id: 'owner', header: 'Owner', accessor: project => project.owner, cell: project => <span className="inline-flex items-center gap-2 whitespace-nowrap"><span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground">{project.owner.split(' ').map(part => part[0]).slice(0,2).join('')}</span>{project.owner}</span> },
    { id: 'status', header: 'Status', accessor: project => project.status, filterOptions: Object.entries(statusNames).map(([value,label]) => ({value,label})), cell: project => <Badge variant={project.status === 'complete' ? 'accent' : project.status === 'paused' ? 'outline' : 'soft'} className="whitespace-nowrap"><span aria-hidden="true" className="size-1.5 rounded-full bg-current"/>{statusNames[project.status]}</Badge> },
    { id: 'progress', header: 'Progress', accessor: project => project.progress, cell: project => <div className="flex min-w-28 items-center gap-3"><Progress value={project.progress} aria-label={`${project.name} progress`} className="h-1.5"/><span className="text-xs tabular-nums text-muted-foreground">{project.progress}%</span></div> },
    { id: 'budget', header: 'Budget', accessor: project => project.budget, align: 'end', cell: project => money.format(project.budget) },
    { id: 'actions', header: 'Actions', hideable: false, cell: project => <DropdownMenu><DropdownMenuTrigger asChild><Button id={`${instance}-${project.id}`} variant="ghost" className="px-3" aria-label={`Actions for ${project.name}`} disabled={pending || readonly}><MoreHorizontal aria-hidden="true"/></Button></DropdownMenuTrigger><DropdownMenuContent align="end" onCloseAutoFocus={event => { if (menuLaunchingDialog.current) { event.preventDefault(); menuLaunchingDialog.current = false } }}><DropdownMenuItem onSelect={() => edit(project)}>Edit project</DropdownMenuItem>{project.archived ? <DropdownMenuItem onSelect={() => { void commit(projects.map(item => item.id === project.id ? { ...item, archived: false } : item), 'Project restored.') }}>Restore project</DropdownMenuItem> : <DropdownMenuItem onSelect={() => { void archive([project.id]) }}>Archive project</DropdownMenuItem>}</DropdownMenuContent></DropdownMenu> },
  ]
  const nav = ([['overview', 'Overview', LayoutDashboard], ['projects', 'Projects', FolderKanban], ['archive', 'Archive', Archive]] as const).map(([id, label, Icon]) => <AppShellNavItem key={id} href={`#${instance}-${id}`} active={view === id} label={label} icon={<Icon/>} onClick={event => { event.preventDefault(); setView(id) }}/>)
  return <AppShell {...props} contentAs={contentAs} brand={<div className="flex items-center gap-3 whitespace-nowrap font-semibold"><span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Waves aria-hidden="true" size={21}/></span><span>{workspaceName}</span></div>} navigation={nav} sidebarFooter={<div className="space-y-2 px-2"><p className="text-xs uppercase tracking-widest text-muted-foreground">Room for good work</p><p className="text-sm">A shared view of what comes next.</p><Badge variant="outline">Studio workspace</Badge></div>} header={<><div className="text-sm text-muted-foreground">Workspace <span aria-hidden="true" className="px-2">/</span><span className="font-medium text-foreground">{view === 'overview' ? 'Overview' : view === 'projects' ? 'Projects' : 'Archive'}</span></div><Badge variant="outline">{active.length} live projects</Badge></>}>
    <div className="@container/dashboard mx-auto max-w-7xl space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">The studio, at a glance</p><h1 className="text-3xl font-semibold tracking-tight @min-[40rem]/dashboard:text-4xl">{view === 'overview' ? 'Make room for what’s next.' : view === 'projects' ? 'Projects in motion.' : 'The work we’ve put away.'}</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{view === 'archive' ? 'Restore a project whenever it needs another chapter.' : 'A little clarity for the work, the people, and the ideas moving forward.'}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={exportRows} disabled={!visible.length || pending}><Download aria-hidden="true"/>Export CSV</Button><Button ref={newButton} onClick={() => edit(null)} disabled={pending || readonly}><Plus aria-hidden="true"/>New project</Button></div></div>
      {view === 'overview' && <><div className="grid gap-4 @min-[32rem]/dashboard:grid-cols-2 @min-[64rem]/dashboard:grid-cols-4">{[
        { label: 'Open projects', value: active.filter(project => project.status !== 'complete').length, note: 'Ideas finding their shape', icon: FolderKanban },
        { label: 'Completed', value: completed, note: 'Ready for their next chapter', icon: CircleCheck },
        { label: 'Portfolio budget', value: money.format(active.reduce((sum, project) => sum + project.budget, 0)), note: `Across ${active.length} live projects`, icon: ArrowUpRight },
        { label: 'Average progress', value: `${average}%`, note: 'An equal view of every project', icon: Waves },
      ].map(metric => <Card key={metric.label}><CardContent className="p-5"><div className="flex items-center justify-between gap-2 text-sm text-muted-foreground"><span>{metric.label}</span><metric.icon size={17} aria-hidden="true"/></div><p className="mt-5 break-words text-3xl font-semibold tracking-tight tabular-nums">{metric.value}</p><p className="mt-2 text-xs text-muted-foreground">{metric.note}</p></CardContent></Card>)}</div>
      <div className="grid gap-6 rounded-2xl border border-border bg-secondary/40 p-6 @min-[48rem]/dashboard:grid-cols-[1fr_1.2fr]"><div><p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">A healthy rhythm</p><h2 className="mt-2 text-xl font-semibold tracking-tight">Every stage has its place.</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">A live breakdown of your portfolio, from the first sketch to the final handoff.</p></div><dl className="grid content-center gap-3">{Object.entries(statusNames).map(([status, name]) => { const count = active.filter(project => project.status === status).length; return <div key={status} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-xs"><dt>{name}</dt><dd className="h-2 overflow-hidden rounded-full bg-background"><span aria-hidden="true" className="block h-full rounded-full bg-primary" style={{width: `${active.length ? count / active.length * 100 : 0}%`}}/></dd><dd className="text-end tabular-nums">{count}</dd></div> })}</dl></div></>}
      <section className="space-y-5"><div className="flex items-center gap-3"><h2 className="text-xl font-semibold tracking-tight">{view === 'archive' ? 'Archived projects' : 'Project portfolio'}</h2><Badge variant="outline">{visible.length}</Badge></div>
        <div className="flex flex-wrap items-center gap-3 text-sm"><p role="status">{notice}</p>{undoIds.length > 0 && <Button variant="ghost" disabled={pending} onClick={async () => { if (await commit(projects.map(project => undoIds.includes(project.id) ? { ...project, archived: false } : project), 'Archive undone.')) setUndoIds([]) }}>Undo archive</Button>}</div>
        {error && !editor && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {readonly && <p className="text-sm text-muted-foreground">This workspace is read-only.</p>}
        <DataTable key={view} data={visible} columns={columns} caption={view === 'archive' ? 'Archived projects' : 'Project portfolio'} getRowId={project => project.id} getRowLabel={project => project.name} loading={pending} selectable={!readonly && view !== 'archive'} defaultState={{ pagination: {pageIndex: 0,pageSize: 5} }} labels={{search: 'Search projects'}} toolbar={({selectedIds,clearSelection,busy}) => <Button variant="outline" disabled={busy} onClick={async () => { if (await archive(selectedIds)) clearSelection() }}><Archive aria-hidden="true"/>Archive selected</Button>}/>
      </section>
    </div>
    <Dialog open={editor !== null} onOpenChange={open => { if (!open && !pending) { setEditor(null); setError('') } }}><DialogContent onCloseAutoFocus={event => { event.preventDefault(); (returnFocus.current?.isConnected ? returnFocus.current : newButton.current)?.focus() }} onEscapeKeyDown={event => { if (pending) event.preventDefault() }} onInteractOutside={event => { if (pending) event.preventDefault() }}><DialogHeader><DialogTitle>{editor?.id ? 'Edit project' : 'New project'}</DialogTitle><DialogDescription>Give the work a name, an owner, and a clear starting point.</DialogDescription></DialogHeader>{editor && <form className="space-y-4" onSubmit={async event => { event.preventDefault(); if (!editor.name.trim() || !editor.client.trim() || !editor.owner.trim()) { setError('Enter a project name, client, and owner.'); return } const project = { ...editor, name: editor.name.trim(), client: editor.client.trim(), owner: editor.owner.trim(), id: editor.id || crypto.randomUUID() }; const next = editor.id ? projects.map(item => item.id === editor.id ? project : item) : [...projects, project]; if (await commit(next, editor.id ? 'Project updated.' : 'Project created.')) setEditor(null) }}>
      <fieldset disabled={pending} className="space-y-4">{(['name','client','owner'] as const).map(key => <Field key={key} label={key === 'name' ? 'Project name' : key === 'client' ? 'Client' : 'Owner'} required><Input value={editor[key]} maxLength={120} onChange={event => setEditor({ ...editor, [key]: event.target.value })}/></Field>)}<div className="grid grid-cols-2 gap-4"><Field label={`Budget (${currency})`} required><Input type="number" min="0" max="1000000000" step="1" value={editor.budget} onChange={event => setEditor({ ...editor, budget: Number(event.target.value) })}/></Field><Field label="Progress (%)" required><Input type="number" min="0" max="100" step="1" value={editor.progress} onChange={event => setEditor({ ...editor, progress: Number(event.target.value) })}/></Field></div><label className="grid gap-2 text-sm font-medium">Status<NativeSelect aria-label="Status" value={editor.status} onChange={event => setEditor({ ...editor, status: event.target.value as DashboardProject['status'] })}>{Object.entries(statusNames).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</NativeSelect></label></fieldset>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<DialogFooter><Button variant="outline" disabled={pending} onClick={() => { setEditor(null); setError('') }}>Cancel</Button><Button type="submit" loading={pending}>Save project</Button></DialogFooter></form>}</DialogContent></Dialog>
  </AppShell>
}
