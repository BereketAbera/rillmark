'use client'
import { useState } from 'react'
import { Field, Input, Button } from 'rillmark'
import { Combobox } from 'rillmark/combobox'
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from 'rillmark/dialog'
export function Controls() {
  const [saved,setSaved]=useState(false)
  return <><form style={{display:'grid',gap:20}} onSubmit={event=>{event.preventDefault();setSaved(true)}}><Field label="Workspace"><Input defaultValue="Estuary" required/></Field><Field label="Project lead"><Combobox options={[{value:'ada',label:'Ada Okafor'},{value:'maya',label:'Maya Chen'}]}/></Field><Button type="submit">Save workspace</Button>{saved&&<p role="status">Workspace saved.</p>}</form><Dialog><DialogTrigger asChild><Button variant="outline" style={{marginTop:20}}>Review workspace</Button></DialogTrigger><DialogContent><DialogTitle>Workspace review</DialogTitle><DialogDescription>Client interactions work after server rendering.</DialogDescription></DialogContent></Dialog></>
}
