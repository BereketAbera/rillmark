"use client"

import * as React from 'react'
import {
  useTable, tableFeatures, rowSortingFeature, createSortedRowModel, sortFns,
  columnFilteringFeature, globalFilteringFeature, createFilteredRowModel, filterFns,
  rowPaginationFeature, createPaginatedRowModel, rowSelectionFeature, columnVisibilityFeature,
  type ColumnDef, type SortingState, type ColumnFiltersState, type RowSelectionState, type PaginationState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Search } from 'lucide-react'
import { cn } from '../lib/rillmark-utils'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { Input } from './input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from './table'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem } from './dropdown-menu'

const features = tableFeatures({
  rowSortingFeature, sortedRowModel: createSortedRowModel(), sortFns,
  columnFilteringFeature, globalFilteringFeature, filteredRowModel: createFilteredRowModel(), filterFns,
  rowPaginationFeature, paginatedRowModel: createPaginatedRowModel(), rowSelectionFeature, columnVisibilityFeature,
})

export interface DataTableColumn<T extends object> {
  /** Stable, unique column ID; also used in controlled state and server queries. */
  id: string
  header: string
  accessor?: (row: T) => string | number | boolean | Date | null | undefined
  cell?: (row: T) => React.ReactNode
  sortable?: boolean
  hideable?: boolean
  align?: 'start' | 'end'
  /** Exact string matches. The empty string is reserved for "all". */
  filterOptions?: { value: string; label: string }[]
}

export interface DataTableState {
  sorting: SortingState
  columnFilters: ColumnFiltersState
  globalFilter: string
  pagination: PaginationState
  rowSelection: RowSelectionState
  columnVisibility: Record<string, boolean>
}

export function createDataTableState(initial: Partial<DataTableState> = {}): DataTableState {
  const pageSize = initial.pagination?.pageSize ?? 10
  const pageIndex = initial.pagination?.pageIndex ?? 0
  return {
    sorting: [], columnFilters: [], globalFilter: '', rowSelection: {}, columnVisibility: {}, ...initial,
    pagination: {
      pageSize: Number.isFinite(pageSize) ? Math.min(200, Math.max(1, Math.floor(pageSize))) : 10,
      pageIndex: Number.isFinite(pageIndex) ? Math.max(0, Math.floor(pageIndex)) : 0,
    },
  }
}

export interface DataTableLabels {
  search: string; columns: string; all: string; pageSize: string; first: string; previous: string; next: string; last: string
  loading: string; empty: string; noMatches: string; retry: string; clearFilters: string; clearSelection: string
  selectPage: string; selectRow: (label: string) => string; sort: (header: string) => string
  selected: (count: number) => string; summary: (from: number, to: number, count: number) => string
  page: (page: number, pages: number) => string
}
const defaultLabels: DataTableLabels = {
  search: 'Search rows', columns: 'Columns', all: 'All', pageSize: 'Rows per page', first: 'First', previous: 'Previous', next: 'Next', last: 'Last',
  loading: 'Loading rows…', empty: 'No rows yet.', noMatches: 'No rows match these filters.', retry: 'Try again', clearFilters: 'Clear filters', clearSelection: 'Clear selection',
  selectPage: 'Select all rows on this page', selectRow: label => `Select ${label}`, sort: header => `Sort by ${header}`,
  selected: count => `${count} selected`, summary: (from, to, count) => `${from}–${to} of ${count} rows`, page: (page, pages) => `Page ${page} of ${pages}`,
}
export interface DataTableSelection<T extends object> {
  /** IDs include selections on other pages, even in server mode. */
  selectedIds: string[]
  /** Only selected records present in the supplied data are available here. */
  selectedRows: T[]
  clearSelection: () => void
  busy: boolean
}
type StateChange = React.Dispatch<React.SetStateAction<DataTableState>>
type DataTableMode =
  | { mode?: 'client'; rowCount?: never; state?: DataTableState; onStateChange?: StateChange }
  | { mode: 'server'; rowCount: number; state: DataTableState; onStateChange: StateChange }
export type DataTableProps<T extends object> = Omit<React.ComponentProps<'div'>, 'children' | 'defaultValue'> & DataTableMode & {
  data: T[]; columns: DataTableColumn<T>[]; caption: string
  /** Never use the array index for mutable or remotely paginated data. */
  getRowId: (row: T) => string
  getRowLabel?: (row: T) => string
  defaultState?: Partial<DataTableState>
  selectable?: boolean
  loading?: boolean
  error?: React.ReactNode
  onRetry?: () => void
  labels?: Partial<DataTableLabels>
  toolbar?: (selection: DataTableSelection<T>) => React.ReactNode
}

const selectStyles = 'h-11 max-w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50'

/** A native table with explicit client/server data ownership and stable selection. */
export function DataTable<T extends object>({ data, columns, caption, getRowId, getRowLabel = getRowId, mode = 'client', rowCount,
  state: controlled, onStateChange, defaultState, selectable = true, loading = false, error, onRetry,
  labels: customLabels, toolbar, className, ...props }: DataTableProps<T>) {
  const labels = { ...defaultLabels, ...customLabels }
  const [internal, setInternal] = React.useState(() => createDataTableState(defaultState))
  const state = controlled ?? internal
  const change = React.useCallback((update: React.SetStateAction<DataTableState>) => {
    if (controlled === undefined) setInternal(update)
    onStateChange?.(update)
  }, [controlled, onStateChange])
  const updateSlice = <K extends keyof DataTableState>(key: K, update: React.SetStateAction<DataTableState[K]>, resetPage = false) => {
    change(previous => ({ ...previous, [key]: typeof update === 'function' ? update(previous[key]) : update,
      ...(resetPage ? { pagination: { ...previous.pagination, pageIndex: 0 } } : {}),
    }))
  }
  const definitions = React.useMemo<ColumnDef<typeof features, T>[]>(() => columns.map(column => ({
    id: column.id, header: column.header, accessorFn: column.accessor,
    enableSorting: Boolean(column.accessor) && column.sortable !== false,
    enableHiding: column.hideable !== false, sortDescFirst: false,
    enableGlobalFilter: Boolean(column.accessor), filterFn: 'equalsString',
  })), [columns])
  const table = useTable({ features, data, columns: definitions, getRowId, state,
    manualSorting: mode === 'server', manualFiltering: mode === 'server', manualPagination: mode === 'server', rowCount,
    autoResetPageIndex: false, enableMultiSort: false, globalFilterFn: 'includesString',
    onSortingChange: update => updateSlice('sorting', update, true),
    onColumnFiltersChange: update => updateSlice('columnFilters', update, true),
    onGlobalFilterChange: update => updateSlice('globalFilter', update, true),
    onPaginationChange: update => updateSlice('pagination', update),
    onRowSelectionChange: update => updateSlice('rowSelection', update),
    onColumnVisibilityChange: update => updateSlice('columnVisibility', update),
  })
  const count = table.getRowCount()
  const pages = Math.max(1, table.getPageCount())
  const page = Math.min(state.pagination.pageIndex, pages - 1)
  // Data can shrink after a deletion or a server response. Keep the requested page valid.
  React.useEffect(() => {
    if (!loading && !error && state.pagination.pageIndex > pages - 1) {
      change(previous => ({ ...previous, pagination: { ...previous.pagination, pageIndex: pages - 1 } }))
    }
  }, [pages, state.pagination.pageIndex, loading, error, change])
  const visible = columns.filter(column => table.getColumn(column.id)?.getIsVisible())
  const rows = table.getRowModel().rows
  const selectedIds = Object.keys(state.rowSelection).filter(id => state.rowSelection[id])
  const selectedRows = data.filter(row => state.rowSelection[getRowId(row)])
  const clearSelection = () => updateSlice('rowSelection', {})
  const filtered = Boolean(state.globalFilter || state.columnFilters.length)
  const busy = loading || Boolean(error)
  const summary = labels.summary(count ? page * state.pagination.pageSize + 1 : 0, Math.min(count, (page + 1) * state.pagination.pageSize), count)
  return <div {...props} className={cn('min-w-0 space-y-4', className)} data-slot="data-table">
    <div className="flex flex-wrap items-end gap-3">
      <label className="relative min-w-48 flex-1"><span className="sr-only">{labels.search}</span><Search aria-hidden="true" size={16} className="pointer-events-none absolute start-3.5 top-3.5 text-muted-foreground"/><Input type="search" value={state.globalFilter} onChange={event => table.setGlobalFilter(event.target.value)} placeholder={labels.search} disabled={loading} className="ps-10"/></label>
      {columns.filter(column => column.filterOptions).map(column => <label key={column.id} className="flex flex-col gap-1 text-xs text-muted-foreground"><span>{column.header}</span><select aria-label={column.header} className={selectStyles} disabled={loading} value={String(state.columnFilters.find(filter => filter.id === column.id)?.value ?? '')} onChange={event => table.getColumn(column.id)?.setFilterValue(event.target.value || undefined)}><option value="">{labels.all}</option>{column.filterOptions?.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>)}
      {filtered && <Button variant="ghost" disabled={loading} onClick={() => change(previous => ({ ...previous, globalFilter: '', columnFilters: [], pagination: { ...previous.pagination, pageIndex: 0 } }))}>{labels.clearFilters}</Button>}
      <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" disabled={loading}><Columns3 aria-hidden="true"/>{labels.columns}</Button></DropdownMenuTrigger><DropdownMenuContent align="end">{columns.map(column => <DropdownMenuCheckboxItem key={column.id} checked={table.getColumn(column.id)?.getIsVisible()} disabled={column.hideable === false || (visible.length === 1 && visible[0].id === column.id)} onSelect={event => event.preventDefault()} onCheckedChange={value => table.getColumn(column.id)?.toggleVisibility(value)}>{column.header}</DropdownMenuCheckboxItem>)}</DropdownMenuContent></DropdownMenu>
    </div>
    {selectable && selectedIds.length > 0 && <div className="flex flex-wrap items-center gap-3 rounded-xl bg-secondary px-4 py-2"><span className="text-sm font-medium" role="status">{labels.selected(selectedIds.length)}</span><Button variant="ghost" disabled={busy} onClick={clearSelection}>{labels.clearSelection}</Button>{toolbar?.({ selectedIds, selectedRows, clearSelection, busy })}</div>}
    <div className="rounded-xl border border-border bg-card" aria-busy={loading}>
      <Table containerLabel={caption}><TableCaption className="sr-only">{caption}</TableCaption><TableHeader><TableRow>
        {selectable && <TableHead className="w-12 px-2"><Checkbox aria-label={labels.selectPage} checked={table.getIsAllPageRowsSelected() && rows.length > 0 ? true : table.getIsSomePageRowsSelected() ? 'indeterminate' : false} disabled={busy || rows.length === 0} onCheckedChange={value => table.toggleAllPageRowsSelected(value === true)}/></TableHead>}
        {visible.map(column => { const engine = table.getColumn(column.id)!; const sorted = engine.getIsSorted(); return <TableHead key={column.id} aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined} className={column.align === 'end' ? 'text-end' : undefined}>{engine.getCanSort() ? <button type="button" disabled={busy} aria-label={labels.sort(column.header)} onClick={() => engine.toggleSorting()} className="inline-flex min-h-11 items-center gap-2 rounded-md text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">{column.header}{sorted === 'asc' ? <ArrowUp aria-hidden="true" size={14}/> : sorted === 'desc' ? <ArrowDown aria-hidden="true" size={14}/> : <ArrowUpDown aria-hidden="true" size={14}/>}</button> : column.header}</TableHead> })}
      </TableRow></TableHeader><TableBody>{error ? <TableRow><TableCell colSpan={visible.length + Number(selectable)} className="py-10 text-center"><div role="alert">{error}</div>{onRetry && <Button className="mt-3" variant="outline" onClick={onRetry}>{labels.retry}</Button>}</TableCell></TableRow> : rows.length ? rows.map(row => <TableRow key={row.id} data-selected={row.getIsSelected()}>
        {selectable && <TableCell className="px-2"><Checkbox aria-label={labels.selectRow(getRowLabel(row.original))} checked={row.getIsSelected()} disabled={busy} onCheckedChange={value => row.toggleSelected(value === true)}/></TableCell>}
        {visible.map(column => <TableCell key={column.id} className={column.align === 'end' ? 'text-end tabular-nums' : undefined}>{column.cell ? column.cell(row.original) : String(column.accessor?.(row.original) ?? '')}</TableCell>)}
      </TableRow>) : <TableRow><TableCell colSpan={visible.length + Number(selectable)} className="py-12 text-center text-muted-foreground">{loading ? labels.loading : filtered ? labels.noMatches : labels.empty}</TableCell></TableRow>}</TableBody></Table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <p role="status" aria-atomic="true" className="text-muted-foreground">{loading ? labels.loading : error ? null : `${summary} · ${labels.page(page + 1, pages)}`}</p>
      <div className="flex flex-wrap items-center gap-2"><label className="flex items-center gap-2 text-muted-foreground">{labels.pageSize}<select aria-label={labels.pageSize} className={selectStyles} value={state.pagination.pageSize} disabled={busy} onChange={event => change(previous => ({ ...previous, pagination: { pageIndex: 0, pageSize: Number(event.target.value) } }))}>{Array.from(new Set([10, 20, 50, state.pagination.pageSize])).sort((a,b) => a-b).map(size => <option key={size} value={size}>{size}</option>)}</select></label><nav aria-label={caption} className="flex flex-wrap gap-1">{[[labels.first, 0, page === 0], [labels.previous, page - 1, page === 0], [labels.next, page + 1, page >= pages - 1], [labels.last, pages - 1, page >= pages - 1]].map(([label, index, disabled]) => <Button key={String(label)} variant="outline" disabled={busy || Boolean(disabled)} onClick={() => table.setPageIndex(Number(index))}>{label}</Button>)}</nav></div>
    </div>
  </div>
}
