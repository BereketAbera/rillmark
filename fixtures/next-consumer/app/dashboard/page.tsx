'use client'
import { ProjectDashboard, type DashboardProject } from 'rillmark/blocks/project-dashboard'
const projects:DashboardProject[]=[
  {id:'identity',name:'Estuary identity',client:'Estuary',owner:'Ada Mensah',status:'active',progress:72,budget:18000},
  {id:'field',name:'Fieldnotes platform',client:'Fieldnotes',owner:'Maya Chen',status:'complete',progress:100,budget:12000},
]
export default function DashboardPage(){return <ProjectDashboard defaultProjects={projects}/>}
