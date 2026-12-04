import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProjectDashboard, type DashboardProject } from 'rillmark/blocks/project-dashboard'
import { encodeCsv } from '../packages/rillmark/src/lib/csv'
const project: DashboardProject={id:'one',name:'Estuary',client:'Studio',owner:'Ada',status:'active',progress:40,budget:1000}
describe('ProjectDashboard',()=>{
  it('neutralizes CSV formulas and quotes separators, line breaks and quotes',()=>{
    expect(encodeCsv([['=HYPERLINK("bad")',' +1','@sum(A1)','safe,field','a\nb']])).toBe('"\'=HYPERLINK(""bad"")","\' +1","\'@sum(A1)","safe,field","a\nb"')
  })
  it('keeps edited values after a rejected save and accepts a retry without duplicate writes',async()=>{
    vi.stubGlobal('matchMedia',vi.fn(()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()})))
    const user=userEvent.setup();const save=vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValue(undefined)
    render(<ProjectDashboard defaultProjects={[project]} onProjectsChange={save}/> )
    await user.click(screen.getByRole('button',{name:'New project'}))
    await user.type(screen.getByRole('textbox',{name:'Project name'}), 'New identity')
    await user.type(screen.getByRole('textbox',{name:'Client'}),'North')
    await user.type(screen.getByRole('textbox',{name:'Owner'}),'Maya')
    await user.click(screen.getByRole('button',{name:'Save project'}))
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be saved')
    expect(screen.getByRole('textbox',{name:'Project name'})).toHaveValue('New identity')
    await user.click(screen.getByRole('button',{name:'Save project'}))
    await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText('New identity')).toBeVisible();expect(save).toHaveBeenCalledTimes(2)
    vi.unstubAllGlobals()
  })
})
