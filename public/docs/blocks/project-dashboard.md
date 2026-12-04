# Project dashboard

A free MIT workspace block composed from AppShell, DataTable and Rillmark primitives. Import from rillmark/blocks/project-dashboard. See [integration and ownership](../blocks.md).

## Compiling example

```tsx
import { ProjectDashboard, type DashboardProject } from 'rillmark/blocks/project-dashboard'

export const demoProjects: DashboardProject[] = [
  {id:'estuary',name:'Estuary identity',client:'Estuary studio',owner:'Ada Mensah',status:'active',progress:72,budget:18500},
  {id:'field',name:'Fieldnotes platform',client:'Fieldnotes',owner:'Maya Chen',status:'active',progress:48,budget:32000},
  {id:'kin',name:'Kinfolk storefront',client:'Kinfolk objects',owner:'Niko Reed',status:'complete',progress:100,budget:12400},
  {id:'atlas',name:'Atlas onboarding',client:'Atlas collective',owner:'Sam Okafor',status:'paused',progress:34,budget:8600},
  {id:'form',name:'Form & function',client:'Form architects',owner:'Ada Mensah',status:'active',progress:85,budget:24000},
  {id:'grove',name:'Grove workspace',client:'Grove',owner:'Maya Chen',status:'active',progress:62,budget:16750},
  {id:'paper',name:'Paper trails',client:'Paper publishing',owner:'Niko Reed',status:'complete',progress:100,budget:9200},
  {id:'tide',name:'Tide mobile',client:'Tide',owner:'Sam Okafor',status:'active',progress:21,budget:28000},
  {id:'earth',name:'Earthbound launch',client:'Earthbound',owner:'Ada Mensah',status:'paused',progress:56,budget:19500},
  {id:'common',name:'Common ground',client:'Common',owner:'Maya Chen',status:'active',progress:39,budget:14200},
  {id:'morrow',name:'Morrow editorial',client:'Morrow',owner:'Niko Reed',status:'complete',progress:100,budget:7800},
  {id:'north',name:'North star',client:'North',owner:'Sam Okafor',status:'active',progress:15,budget:21500},
]
/** Local demonstration data resets on reload. Connect onProjectsChange to your API to persist it. */
export default function ProjectDashboardDemo({ standalone=false }: {standalone?:boolean}) {
  return <ProjectDashboard defaultProjects={demoProjects} contentAs={standalone?'main':'div'} className="overflow-hidden rounded-2xl border border-border"/>
}

```

[Canonical block source and typed props](../../source/blocks/project-dashboard.tsx)
