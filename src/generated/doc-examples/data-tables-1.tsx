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
