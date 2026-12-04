import { createRoot } from 'react-dom/client'
import { useState, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { DirectionProvider } from 'rillmark/direction-provider'
import { Button } from 'rillmark/button'
import { Toggle } from 'rillmark/toggle'
import { Badge } from 'rillmark/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from 'rillmark/card'
import { Alert, AlertTitle, AlertDescription } from 'rillmark/alert'
import { Breadcrumbs, BreadcrumbList, BreadcrumbItem, BreadcrumbPage } from 'rillmark/breadcrumbs'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from 'rillmark/accordion'
import { Field } from 'rillmark/field'
import { Input } from 'rillmark/input'
import { Stepper } from 'rillmark/stepper'
import { Timeline, TimelineItem, TimelineTitle, TimelineDescription } from 'rillmark/timeline'
import { ToolCall } from 'rillmark/tool-call'
import { SourceCitation } from 'rillmark/source-citation'
import { Pagination } from 'rillmark/pagination'
import { Meter } from 'rillmark/meter'
import { Combobox } from 'rillmark/combobox'
import { TagInput } from 'rillmark/tag-input'
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from 'rillmark/alert-dialog'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuItem } from 'rillmark/dropdown-menu'
import '../../src/styles.css'

const identifier = 'coastal_research_workspace_2026_annual_restoration_report'
const direction = new URLSearchParams(location.search).get('dir') === 'rtl' ? 'rtl' : 'ltr'
document.documentElement.dir = direction
function Sample({name, children}: {name:string;children:ReactNode}) {
 return <section data-case={name} style={{width:'100%', minWidth:0}}><h2 style={{fontSize:14,marginBottom:12}}>{name}</h2><div data-surface style={{width:240,maxWidth:'100%',border:'1px solid var(--border)',padding:12,boxSizing:'border-box'}}>{children}</div></section>
}
function LayoutFixture() {
 const [page,setPage] = useState(2)
 return <DirectionProvider dir={direction}><main style={{width:'calc(100% - 32px)',maxWidth:900,margin:'24px auto',display:'grid',gap:28}}>
  <h1>Responsive component contracts</h1>
  <Sample name="Button"><Button><ArrowRight aria-hidden="true"/>{identifier}</Button></Sample>
  <Sample name="Toggle"><Toggle><ArrowRight aria-hidden="true"/>{identifier}</Toggle></Sample>
  <Sample name="Badge"><Badge>{identifier}</Badge></Sample>
  <Sample name="Card"><Card><CardHeader><CardTitle>{identifier}</CardTitle><CardDescription>{identifier}</CardDescription></CardHeader><CardContent>{identifier}</CardContent></Card></Sample>
  <Sample name="Alert"><Alert><AlertTitle>{identifier}</AlertTitle><AlertDescription>{identifier}</AlertDescription></Alert></Sample>
  <Sample name="Breadcrumbs"><Breadcrumbs><BreadcrumbList><BreadcrumbItem><BreadcrumbPage>{identifier}</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumbs></Sample>
  <Sample name="Accordion"><Accordion type="single" defaultValue="details" collapsible><AccordionItem value="details"><AccordionTrigger>{identifier}</AccordionTrigger><AccordionContent>{identifier}</AccordionContent></AccordionItem></Accordion></Sample>
  <Sample name="Field"><Field label={identifier} description={identifier}><Input defaultValue={identifier}/></Field></Sample>
  <Sample name="Field alignment"><div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12}}><Field label="Name"><Input aria-label="Aligned name"/></Field><Field label="City" description="Your primary research location."><Input aria-label="Aligned city"/></Field></div></Sample>
  <Sample name="Stepper"><Stepper value="review" steps={[{id:'review',title:identifier,description:identifier}]}/></Sample>
  <Sample name="Timeline"><Timeline><TimelineItem><TimelineTitle>{identifier}</TimelineTitle><TimelineDescription>{identifier}</TimelineDescription></TimelineItem></Timeline></Sample>
  <Sample name="ToolCall"><ToolCall title={identifier} state="completed" open>{identifier}</ToolCall></Sample>
  <Sample name="SourceCitation"><SourceCitation href="#source" source={identifier} version={identifier}/></Sample>
  <Sample name="Pagination"><Pagination page={page} pageCount={8} onPageChange={setPage}/></Sample>
  <Sample name="Combobox"><Combobox aria-label="Research project" options={Array.from({length:20},(_,i)=>({value:String(i),label:`Research project ${i+1}`}))}/></Sample>
  <Sample name="Meter"><Meter aria-label="Storage used" value={35}/></Sample>
  <Sample name="TagInput"><TagInput aria-label="Report tags" defaultValue={[identifier]}/></Sample>
  <div style={{display:'flex',flexWrap:'wrap',gap:12}}>
   <AlertDialog><AlertDialogTrigger asChild><Button>Open confirmation</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{identifier}</AlertDialogTitle><AlertDialogDescription>Confirm the report for {identifier}.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep working</AlertDialogCancel></AlertDialogFooter></AlertDialogContent></AlertDialog>
   <DropdownMenu><DropdownMenuTrigger asChild><Button>Open report menu</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuSub><DropdownMenuSubTrigger>Share report</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>{identifier}</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub></DropdownMenuContent></DropdownMenu>
  </div>
 </main></DirectionProvider>
}
createRoot(document.getElementById('root')!).render(<LayoutFixture/> )
