import { useState } from 'react'
import { AppShell, AppShellNavItem } from 'rillmark/app-shell'
export default function AppShellDemo() {
  const [view,setView]=useState('Overview')
  return <AppShell contentAs="div" className="w-full overflow-hidden rounded-2xl border border-border" brand={<strong>Estuary</strong>} header={<span>{view}</span>} navigation={['Overview','Projects','Archive'].map(label=><AppShellNavItem key={label} href={`#${label.toLowerCase()}`} label={label} active={view===label} onClick={event=>{event.preventDefault();setView(label)}}/>)}><h2 className="text-xl font-semibold">{view}</h2><p className="mt-3 text-sm text-muted-foreground">Your workspace, with room to grow. Resize to try the mobile navigation.</p></AppShell>
}
