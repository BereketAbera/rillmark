# AppShell

A workspace that finds its rhythm.

Compose brand, navigation, header and content. Desktop collapse and mobile open state can be controlled. Navigation responds to the shell container width (768px), including embedded panels. AppShellNavItem preserves link semantics and closes mobile navigation on activation. Set contentAs="div" when embedding inside an existing main landmark. Localize labels and use logical direction with DirectionProvider.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/app-shell`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
import { useState } from 'react'
import { AppShell, AppShellNavItem } from 'rillmark/app-shell'
export default function AppShellDemo() {
  const [view,setView]=useState('Overview')
  return <AppShell contentAs="div" className="w-full overflow-hidden rounded-2xl border border-border" brand={<strong>Estuary</strong>} header={<span>{view}</span>} navigation={['Overview','Projects','Archive'].map(label=><AppShellNavItem key={label} href={`#${label.toLowerCase()}`} label={label} active={view===label} onClick={event=>{event.preventDefault();setView(label)}}/>)}><h2 className="text-xl font-semibold">{view}</h2><p className="mt-3 text-sm text-muted-foreground">Your workspace, with room to grow. Resize to try the mobile navigation.</p></AppShell>
}

```

## API

Exports (generated from TypeScript): `AppShell`, `AppShellNavItem`. Native element and underlying Radix props are forwarded.

Locally declared props (generated):

| Component.prop | Type | Requirement/default | Description |
|---|---|---|---|
| AppShell.brand | `ReactNode` | Required |  |
| AppShell.navigation | `ReactNode` | Required |  |
| AppShell.header | `ReactNode` | Optional |  |
| AppShell.sidebarFooter | `ReactNode` | Optional |  |
| AppShell.collapsed | `boolean` | Optional |  |
| AppShell.defaultCollapsed | `boolean` | false |  |
| AppShell.onCollapsedChange | `((collapsed: boolean) => void)` | Optional |  |
| AppShell.mobileOpen | `boolean` | Optional |  |
| AppShell.onMobileOpenChange | `((open: boolean) => void)` | Optional |  |
| AppShell.contentAs | `"div" \| "main"` | main | Use div when embedding inside an existing main landmark. |
| AppShell.mainId | `string` | Optional |  |
| AppShell.labels | `Partial<{ navigation: string; open: string; close: string; collapse: string; expand: string; skip: string; description: string; }>` | Optional |  |
| AppShellNavItem.label | `string` | Required |  |
| AppShellNavItem.icon | `ReactNode` | Optional |  |
| AppShellNavItem.active | `boolean` | false |  |

[Readable source](../../source/app-shell.tsx)
