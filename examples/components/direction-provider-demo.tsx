import { DirectionProvider } from 'rillmark/direction-provider'
import { Tabs, TabsList, TabsTrigger, TabsContent } from 'rillmark/tabs'

export default function ComponentDemo() {
  return <DirectionProvider dir="rtl"><div dir="rtl" className="w-full max-w-md">
    <Tabs defaultValue="overview"><TabsList aria-label="أقسام المشروع"><TabsTrigger value="overview">نظرة عامة</TabsTrigger><TabsTrigger value="activity">النشاط</TabsTrigger></TabsList>
      <TabsContent value="overview">مساحة للعمل المشترك.</TabsContent><TabsContent value="activity">آخر تحديثات المشروع.</TabsContent>
    </Tabs>
  </div></DirectionProvider>
}
