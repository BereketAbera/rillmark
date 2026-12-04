# DirectionProvider

A shared direction for interactive controls.

Wrap your interface in DirectionProvider and set the matching dir on html or the local DOM container. The provider passes direction through Radix portals and keyboard interactions; it does not translate labels. Sheet supports logical start/end sides alongside physical left/right.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/direction-provider`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
import { DirectionProvider } from 'rillmark/direction-provider'
import { Tabs, TabsList, TabsTrigger, TabsContent } from 'rillmark/tabs'

export default function ComponentDemo() {
  return <DirectionProvider dir="rtl"><div dir="rtl" className="w-full max-w-md">
    <Tabs defaultValue="overview"><TabsList aria-label="أقسام المشروع"><TabsTrigger value="overview">نظرة عامة</TabsTrigger><TabsTrigger value="activity">النشاط</TabsTrigger></TabsList>
      <TabsContent value="overview">مساحة للعمل المشترك.</TabsContent><TabsContent value="activity">آخر تحديثات المشروع.</TabsContent>
    </Tabs>
  </div></DirectionProvider>
}

```

## API

Exports (generated from TypeScript): `DirectionProvider`. Native element and underlying Radix props are forwarded.

Use the underlying native element or Radix primitive props shown in the example. No additional configuration is required.

[Readable source](../../source/direction-provider.tsx)
