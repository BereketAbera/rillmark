import { Card, CardHeader, CardTitle, CardDescription, CardContent } from 'rillmark'
import { Controls } from './controls'
export default function Page() {
  return <main style={{maxWidth:720,margin:'32px auto',padding:24}}><h1 style={{fontSize:28,marginBottom:24}}>Rillmark Next consumer</h1><Card><CardHeader><CardTitle as="h2">Server-rendered card</CardTitle><CardDescription>A packed library crossing a real React server/client boundary.</CardDescription></CardHeader><CardContent><Controls/></CardContent></Card></main>
}
