import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DataTable, createDataTableState, type DataTableColumn } from 'rillmark/data-table'
type Row = {id:string;name:string;status:string;score:number}
const data: Row[] = Array.from({length:12},(_,i)=>({id:`row-${i}`,name:`Project ${String(i+1).padStart(2,'0')}`,status:i%2?'Paused':'Active',score:12-i}))
const columns: DataTableColumn<Row>[] = [
  {id:'name',header:'Name',accessor:row=>row.name,hideable:false},
  {id:'status',header:'Status',accessor:row=>row.status,filterOptions:[{value:'Active',label:'Active'},{value:'Paused',label:'Paused'}]},
  {id:'score',header:'Score',accessor:row=>row.score},
]
const props={data,columns,caption:'Projects',getRowId:(row:Row)=>row.id,getRowLabel:(row:Row)=>row.name}
describe('DataTable contracts',()=>{
  it('sorts numerically, filters exact facets, searches and resets the page atomically',async()=>{
    const user=userEvent.setup();render(<DataTable {...props}/>)
    await user.click(screen.getByRole('button',{name:'Next'}))
    expect(screen.getByText('Project 11')).toBeVisible()
    await user.click(screen.getByRole('button',{name:'Sort by Score'}))
    expect(screen.getByText(/Page 1 of 2/)).toBeVisible()
    expect(within(screen.getByRole('table')).getAllByRole('row')[1]).toHaveTextContent('Project 12')
    expect(screen.getByRole('button',{name:'Sort by Score'}).closest('th')).toHaveAttribute('aria-sort','ascending')
    await user.selectOptions(screen.getByLabelText('Status'),'Active')
    expect(screen.queryByText('Project 12')).not.toBeInTheDocument()
    expect(screen.getByText(/of 6 rows/)).toBeVisible()
    await user.type(screen.getByRole('searchbox',{name:'Search rows'}),'Project 03')
    expect(screen.getByText(/of 1 rows/)).toBeVisible()
    await user.click(screen.getByRole('button',{name:'Clear filters'}))
    expect(screen.getByText(/of 12 rows/)).toBeVisible()
  })
  it('keeps selection on stable IDs across sorting and pages; select-all affects this page only',async()=>{
    const user=userEvent.setup();render(<DataTable {...props}/>)
    await user.click(screen.getByRole('checkbox',{name:'Select Project 01'}))
    expect(screen.getByRole('checkbox',{name:'Select all rows on this page'})).toHaveAttribute('aria-checked','mixed')
    await user.click(screen.getByRole('button',{name:'Next'}))
    await user.click(screen.getByRole('checkbox',{name:'Select all rows on this page'}))
    expect(screen.getByText('3 selected')).toBeVisible()
    await user.click(screen.getByRole('button',{name:'Sort by Score'}))
    expect(screen.getByRole('checkbox',{name:'Select Project 12'})).toBeChecked()
    await user.click(screen.getByRole('button',{name:'Clear selection'}))
    expect(screen.queryByText('3 selected')).not.toBeInTheDocument()
  })
  it('clamps a page after deletion and distinguishes empty, loading and error states',async()=>{
    const user=userEvent.setup();const {rerender}=render(<DataTable {...props}/> )
    await user.click(screen.getByRole('button',{name:'Last'}))
    rerender(<DataTable {...props} data={data.slice(0,2)}/> )
    await waitFor(()=>expect(screen.getByText('Project 01')).toBeVisible())
    expect(screen.getByRole('button',{name:'Next'})).toBeDisabled()
    rerender(<DataTable {...props} data={[]} loading/> )
    expect(screen.getByRole('status')).toHaveTextContent('Loading rows')
    const retry=vi.fn();rerender(<DataTable {...props} data={[]} error="Request failed" onRetry={retry}/> )
    expect(screen.getByRole('alert')).toHaveTextContent('Request failed')
    await user.click(screen.getByRole('button',{name:'Try again'}));expect(retry).toHaveBeenCalledOnce()
    rerender(<DataTable {...props} data={[]}/> )
    expect(screen.getByText('No rows yet.')).toBeVisible()
  })
  it('delegates server transforms and preserves IDs whose records are not loaded',async()=>{
    const user=userEvent.setup()
    function Server(){const [state,setState]=React.useState(()=>createDataTableState({rowSelection:{'remote-row':true}}));return <><DataTable {...props} data={data.slice(0,2)} mode="server" rowCount={102} state={state} onStateChange={setState}/><output aria-label="Query">{JSON.stringify(state)}</output></>}
    render(<Server/>)
    await user.type(screen.getByRole('searchbox'),'no local match')
    expect(screen.getByText('Project 01')).toBeVisible()
    expect(screen.getByText('1 selected')).toBeVisible()
    await user.click(screen.getByRole('button',{name:'Next'}))
    expect(screen.getByLabelText('Query')).toHaveTextContent('"pageIndex":1')
    expect(screen.getByLabelText('Query')).toHaveTextContent('no local match')
    expect(screen.getByText(/of 102 rows/)).toBeVisible()
  })
  it('hides optional columns while keeping required columns available',async()=>{
    const user=userEvent.setup();render(<DataTable {...props}/> )
    await user.click(screen.getByRole('button',{name:'Columns'}))
    expect(screen.getByRole('menuitemcheckbox',{name:'Name'})).toHaveAttribute('aria-disabled','true')
    await user.click(screen.getByRole('menuitemcheckbox',{name:'Score'}))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('button',{name:'Sort by Score'})).not.toBeInTheDocument()
  })
})
