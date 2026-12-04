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
