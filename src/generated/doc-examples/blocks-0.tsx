import { ProjectDashboard, type DashboardProject } from 'rillmark/blocks/project-dashboard'
const projects: DashboardProject[] = [
  {id:'identity',name:'Estuary identity',client:'Estuary studio',owner:'Ada Mensah',status:'active',progress:72,budget:18500},
]
export function StudioWorkspace() {
  return <ProjectDashboard defaultProjects={projects} workspaceName="Estuary studio"/>
}
