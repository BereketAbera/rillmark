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
