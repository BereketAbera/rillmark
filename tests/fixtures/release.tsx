import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Field } from 'rillmark/field'
import { Input } from 'rillmark/input'
import { Button } from 'rillmark/button'
import { Combobox } from 'rillmark/combobox'
import { NumberInput } from 'rillmark/number-input'
import { TagInput } from 'rillmark/tag-input'
import { Checkbox } from 'rillmark/checkbox'
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from 'rillmark/dialog'
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription } from 'rillmark/sheet'
import { Tabs, TabsList, TabsTrigger, TabsContent } from 'rillmark/tabs'
import { DirectionProvider } from 'rillmark/direction-provider'
import { Card, CardHeader, CardTitle, CardContent } from 'rillmark/card'
import { Pagination } from 'rillmark/pagination'
import '../../src/styles.css'

const options=[{value:'ada',label:'Ada Okafor'},{value:'maya',label:'Maya Chen'},{value:'niko',label:'Niko Berg',disabled:true}]
function ReleaseFixture() {
  const [submitted,setSubmitted]=useState('')
  const [rtl,setRtl]=useState(false)
  const [page,setPage]=useState(1)
  return <DirectionProvider dir={rtl?'rtl':'ltr'}><main dir={rtl?'rtl':'ltr'} className="mx-auto grid max-w-3xl gap-6 p-8" data-testid="release-surface">
    <header className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-2xl font-semibold">Workspace controls</h1><Button variant="outline" onClick={()=>setRtl(!rtl)}>Toggle direction</Button></header>
    <Card><CardHeader><CardTitle as="h2">Project settings</CardTitle></CardHeader><CardContent>
      <form className="grid gap-5" onSubmit={event=>{event.preventDefault();setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))}}>
        <Field label="Workspace name" description="Visible to your team."><Input name="name" defaultValue="Estuary" required /></Field>
        <Field label="Project lead"><Combobox name="lead" options={options} defaultValue="ada" /></Field>
        <div className="grid gap-5 sm:grid-cols-2"><Field label="Team seats"><NumberInput name="seats" min={1} max={20} defaultValue={4} /></Field><Field label="Project tags"><TagInput name="tags" defaultValue={['Research']} /></Field></div>
        <Field label="Weekly updates"><Checkbox name="updates" defaultChecked /></Field>
        <div className="flex flex-wrap gap-3"><Button type="submit">Save settings</Button><Button type="reset" variant="outline">Reset settings</Button></div>
      </form>
      <output className="mt-3 block text-sm" aria-label="Saved values">{submitted}</output>
    </CardContent></Card>
    <Tabs defaultValue="overview"><TabsList aria-label="Project sections"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="activity">Activity</TabsTrigger></TabsList><TabsContent value="overview">A shared place for thoughtful work.</TabsContent><TabsContent value="activity">Three updates are ready to review.</TabsContent></Tabs>
    <div className="flex flex-wrap gap-3"><Dialog><DialogTrigger asChild><Button>Review workspace</Button></DialogTrigger><DialogContent><DialogTitle>Review workspace</DialogTitle><DialogDescription>Check the name before continuing.</DialogDescription><Field label="Review name"><Input defaultValue="Estuary" /></Field></DialogContent></Dialog>
      <Sheet><SheetTrigger asChild><Button variant="outline">Open project panel</Button></SheetTrigger><SheetContent side="start"><SheetTitle>Project panel</SheetTitle><SheetDescription>Supporting details for the workspace.</SheetDescription><Button>Panel action</Button></SheetContent></Sheet>
    </div>
    <Pagination page={page} pageCount={3} onPageChange={setPage}/>
  </main></DirectionProvider>
}
createRoot(document.getElementById('root')!).render(<ReleaseFixture/> )
