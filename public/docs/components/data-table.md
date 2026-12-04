# DataTable

Useful data, with room to act.

A native table powered by TanStack Table. Stable row IDs preserve selection through sorting and pagination. Client mode owns transforms; server mode requires controlled state and rowCount and delegates all three transforms to your API. Selected IDs can span pages; selectedRows includes only supplied records. Keep columns stable for large datasets. Use the Data tables guide for integration and limits.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/data-table`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
import { DataTable, type DataTableColumn } from 'rillmark/data-table'
type Member = { id: string; name: string; role: string; projects: number }
const members: Member[] = [
  {id:'ada',name:'Ada Mensah',role:'Design',projects:8},
  {id:'maya',name:'Maya Chen',role:'Engineering',projects:5},
  {id:'niko',name:'Niko Reed',role:'Design',projects:3},
  {id:'sam',name:'Sam Okafor',role:'Operations',projects:6},
]
const columns: DataTableColumn<Member>[] = [
  {id:'name',header:'Name',accessor:row=>row.name,hideable:false},
  {id:'role',header:'Role',accessor:row=>row.role,filterOptions:['Design','Engineering','Operations'].map(value=>({value,label:value}))},
  {id:'projects',header:'Projects',accessor:row=>row.projects,align:'end'},
]
export default function DataTableDemo() {
  return <div className="w-full"><DataTable data={members} columns={columns} caption="Studio members" getRowId={row=>row.id} getRowLabel={row=>row.name}/></div>
}

```

## API

Exports (generated from TypeScript): `createDataTableState`, `DataTable`. Native element and underlying Radix props are forwarded.

Locally declared props (generated):

| Component.prop | Type | Requirement/default | Description |
|---|---|---|---|
| createDataTableState.sorting | `SortingState` | Optional |  |
| createDataTableState.columnFilters | `ColumnFiltersState` | Optional |  |
| createDataTableState.globalFilter | `string` | Optional |  |
| createDataTableState.pagination | `PaginationState` | Optional |  |
| createDataTableState.rowSelection | `RowSelectionState` | Optional |  |
| createDataTableState.columnVisibility | `Record<string, boolean>` | Optional |  |
| DataTable.mode | `"client" \| "server"` | client |  |
| DataTable.rowCount | `number` | Optional |  |
| DataTable.state | `DataTableState` | Optional |  |
| DataTable.onStateChange | `StateChange` | Optional |  |
| DataTable.data | `T[]` | Required |  |
| DataTable.columns | `DataTableColumn<T>[]` | Required |  |
| DataTable.caption | `string` | Required |  |
| DataTable.getRowId | `(row: T) => string` | Required | Never use the array index for mutable or remotely paginated data. |
| DataTable.getRowLabel | `((row: T) => string)` | Optional |  |
| DataTable.defaultState | `Partial<DataTableState>` | Optional |  |
| DataTable.selectable | `boolean` | true |  |
| DataTable.loading | `boolean` | false |  |
| DataTable.error | `ReactNode` | Optional |  |
| DataTable.onRetry | `(() => void)` | Optional |  |
| DataTable.labels | `Partial<DataTableLabels>` | Optional |  |
| DataTable.toolbar | `((selection: DataTableSelection<T>) => ReactNode)` | Optional |  |

[Readable source](../../source/data-table.tsx)
