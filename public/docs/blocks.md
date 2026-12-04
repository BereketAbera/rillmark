# A workspace, ready to make your own

The project dashboard is the first free premium-style Rillmark block: original composition, editable TypeScript, the same MIT license as the components, and no separate paid package or runtime service. It combines AppShell, DataTable, dialogs, menus, metric cards and a status distribution.

[Open the live dashboard](#/blocks/project-dashboard), [read the compiling example](/docs/blocks/project-dashboard.md), or [inspect the source](/source/blocks/project-dashboard.tsx).

```tsx
import { ProjectDashboard, type DashboardProject } from 'rillmark/blocks/project-dashboard'
const projects: DashboardProject[] = [
  {id:'identity',name:'Estuary identity',client:'Estuary studio',owner:'Ada Mensah',status:'active',progress:72,budget:18500},
]
export function StudioWorkspace() {
  return <ProjectDashboard defaultProjects={projects} workspaceName="Estuary studio"/>
}
```

Load `rillmark/styles.css` once, or use `rillmark/tailwind.css` with Tailwind 4. Both distributions include block styling. The dedicated block subpath keeps domain-specific blocks separate from the component barrel.

## What works

- Overview, Projects and Archive navigation; desktop sidebar collapse and mobile modal navigation.
- Metrics and status distribution derived from live project records.
- Sorting, search, facets, selection, column visibility and pagination.
- Create/edit forms with required fields and numeric bounds; pending saves prevent duplicate writes.
- Bulk archive, restore and undo of the latest archive without replacing unrelated project edits.
- CSV export of all records in the current workspace view, regardless of table search/page. Fields are quoted and spreadsheet formula prefixes neutralized.

The demo data is in memory and resets on reload. It does not pretend to have a backend. The block's English copy is editable source; the underlying DataTable and AppShell have configurable labels. Money formatting accepts `locale` and `currency`; store all project budgets in that currency. Progress is an integer from 0 to 100 and budgets are nonnegative whole currency units. Validate records at your API boundary.

## Persisting changes

Pass `projects` and `onProjectsChange` for controlled use. The callback receives the proposed complete list. Resolve only after persistence succeeds, then update the controlled list; reject on failure so the form keeps its entries and displays an error. A controlled list without a callback is read-only. For substantial datasets, use the lower-level DataTable server mode and a mutation API instead of replacing a whole collection.

```tsx
import { useState } from 'react'
import { ProjectDashboard, type DashboardProject } from 'rillmark/blocks/project-dashboard'
export function SavedWorkspace({ initialProjects, save }: { initialProjects: DashboardProject[]; save: (next: DashboardProject[]) => Promise<DashboardProject[]> }) {
  const [projects,setProjects]=useState(initialProjects)
  return <ProjectDashboard projects={projects} onProjectsChange={async next=>{const persisted=await save(next);setProjects(persisted)}}/>
}
```

Your application owns authentication, authorization, storage, request cancellation, concurrent-edit conflict handling and audit history. Use versioned writes when multiple people can edit. The block serializes its own writes but cannot prevent another browser changing the same record. Form errors intentionally avoid exposing raw server messages.

## AppShell on its own

Import `AppShell` and `AppShellNavItem` from `rillmark/app-shell`. Supply brand, navigation, optional header and sidebar footer slots; the children become the main content. Native anchor props remain available for your router. Set `active` for the current route. Collapsed labels remain accessible and reveal native hover titles. The shell uses its own width, not the browser width, to show desktop navigation at 768px. Narrow embedded panels get the same mobile navigation as a phone; expanding the container closes an open mobile panel and moves focus into the content.

Use `collapsed`/`onCollapsedChange` and `mobileOpen`/`onMobileOpenChange` if your application owns these states. Use `defaultCollapsed` for an uncontrolled preference. Navigation closes after ordinary link activation; modified clicks retain native browser behavior. Resizing to desktop closes the mobile panel so a hidden modal cannot trap focus.

For a full page, leave `contentAs="main"`. For docs previews or a workspace inside an existing main landmark, set `contentAs="div"`. Customize the shell's labels, supply a matching DOM direction with DirectionProvider, and use real destination URLs in production navigation. Each shell creates a unique skip-link target unless you provide `mainId`.

## Release status

These additions are part of the unpublished 0.3 preview. Source, type declarations, automated behavior and package consumers are verified together; real Safari/iOS and assistive-technology sessions remain explicit release gates. This is the first block in the collection, not a claim that the full premium catalog is complete.
