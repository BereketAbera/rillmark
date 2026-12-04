import { useState } from 'react'
import { ProjectDashboard, type DashboardProject } from 'rillmark/blocks/project-dashboard'
export function SavedWorkspace({ initialProjects, save }: { initialProjects: DashboardProject[]; save: (next: DashboardProject[]) => Promise<DashboardProject[]> }) {
  const [projects,setProjects]=useState(initialProjects)
  return <ProjectDashboard projects={projects} onProjectsChange={async next=>{const persisted=await save(next);setProjects(persisted)}}/>
}
