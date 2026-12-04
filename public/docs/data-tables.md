# Tables that carry their weight

DataTable combines a semantic HTML table with TanStack Table 9. It supports single-column sorting, text search across accessor columns, exact-match facets, column visibility, pagination and selection by stable row ID. It uses native table navigation rather than promising spreadsheet or ARIA-grid keyboard behavior.

Import from `rillmark/data-table`; load either Rillmark stylesheet once. Keep column definitions outside render or memoize them for larger datasets. Give each column a unique ID and each row an immutable ID. The accessor supplies sort/filter values; `cell` only changes presentation. Dates are sorted as dates; format them in your cell renderer.

## Client state

Pass the full dataset in client mode. Default page size is 10. Use `defaultState` for initial preferences or `state` and `onStateChange` for controlled operation. Create complete state with `createDataTableState`; pagination is zero-based. Do not switch a mounted table between controlled and uncontrolled modes. When controlling it, apply the functional state update to your latest state.

```tsx
import { useState } from 'react'
import { DataTable, createDataTableState, type DataTableColumn } from 'rillmark/data-table'
type Project = { id: string; name: string; budget: number }
const columns: DataTableColumn<Project>[] = [
  { id: 'name', header: 'Project', accessor: row => row.name, hideable: false },
  { id: 'budget', header: 'Budget', accessor: row => row.budget, align: 'end' },
]
export function ProjectTable({ projects }: { projects: Project[] }) {
  const [state, setState] = useState(() => createDataTableState())
  return <DataTable data={projects} columns={columns} caption="Projects" getRowId={row => row.id} getRowLabel={row => row.name} state={state} onStateChange={setState}/>
}
```

Sorting and filtering reset the page in the same update. A smaller result set clamps an out-of-range page. Page sizes are bounded to 1–200 by the state initializer; use the initializer for restored preferences and validate persisted column IDs against your schema. Set `hideable: false` on an essential identifying column. Do not supply state that hides every column.

## Server mode

Use `mode="server"` with controlled state and the total filtered `rowCount`. Your API must filter, sort and paginate together. Passing a single remote page in client mode would only transform that page. Server mode deliberately performs none of those transforms locally.

The following compiling adapter accepts an application-owned loader. It cancels obsolete responses, preserves the last result while loading, and presents errors with a retry. The loader must authorize the request, allowlist sort/filter column IDs, validate page bounds and return the total count for the current filters. Do not turn client column IDs directly into SQL.

```tsx
import { useEffect, useState } from 'react'
import { DataTable, createDataTableState, type DataTableState, type DataTableColumn } from 'rillmark/data-table'
type Project = { id: string; name: string }
type Query = Pick<DataTableState, 'sorting' | 'columnFilters' | 'globalFilter' | 'pagination'>
const columns: DataTableColumn<Project>[] = [{id:'name',header:'Project',accessor:row=>row.name,hideable:false}]
export function RemoteProjects({ loadPage }: { loadPage: (query: Query, signal: AbortSignal) => Promise<{rows:Project[];rowCount:number}> }) {
  const [state,setState]=useState(()=>createDataTableState())
  const [result,setResult]=useState<{rows:Project[];rowCount:number}>({rows:[],rowCount:0})
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [attempt,setAttempt]=useState(0)
  const {sorting,columnFilters,globalFilter,pagination}=state
  useEffect(()=>{
    const controller=new AbortController()
    setLoading(true);setError('')
    loadPage({sorting,columnFilters,globalFilter,pagination},controller.signal)
      .then(next=>{if(!controller.signal.aborted)setResult(next)})
      .catch(()=>{if(!controller.signal.aborted)setError('Projects could not be loaded.')})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false)})
    return ()=>controller.abort()
  },[sorting,columnFilters,globalFilter,pagination,loadPage,attempt])
  return <DataTable mode="server" data={result.rows} rowCount={result.rowCount} columns={columns} state={state} onStateChange={setState} caption="Projects" getRowId={row=>row.id} getRowLabel={row=>row.name} loading={loading} error={error} onRetry={()=>setAttempt(value=>value+1)}/>
}
```

Keep `loadPage` stable. A query library can own this lifecycle instead. For expensive search endpoints, debounce the request key in your application and preserve cancellation. The table does not fetch or cache data itself.

## Selection and bulk actions

The header checkbox selects only the current page. Selection persists across filters, sorting and pagination. The toolbar receives `selectedIds`, `selectedRows`, `busy` and `clearSelection`. In server mode, IDs may include other pages, but `selectedRows` includes only records currently supplied in `data`. Bulk APIs should accept IDs, recheck permissions and return per-record outcomes. Clear successful selections after the server acknowledges the change. Prune deleted IDs in controlled state; the table cannot infer whether a missing record was deleted or is merely on another page.

Use `loading`, `error` and `onRetry` for explicit data states. `loading` disables table controls but custom cell actions and toolbar buttons must honor your pending state. There is no built-in editable-cell, virtualization, grouped-header, pinning or infinite-scroll contract in this release. Benchmark your real data and use server mode for large datasets.

## Accessibility and localization

Provide a meaningful caption, descriptive row labels and text equivalents for custom cells. Sort headers expose `aria-sort`; all actions are buttons, with page and selection announcements. The scroll region is keyboard focusable, and mobile layouts scroll the table within the page. All built-in copy is configurable through `labels`, including count/page functions. Use DirectionProvider and the matching DOM `dir` for RTL.

Native focus, refs and row/cell rendering remain available in the lower-level `rillmark/table` primitives when your workflow needs a different composition.
