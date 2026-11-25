import { Client } from 'eve/client'
import { mkdir, writeFile } from 'node:fs/promises'
import type { ModelCall } from '../lib/model-calls'
if (process.env.RUN_LIVE_EVALS !== '1') throw new Error('Set RUN_LIVE_EVALS=1 to authorize model calls for this evaluation.')
const origin = process.env.APP_ORIGIN!
const login = await fetch(`${origin}/eve/v1/workbench/login`,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({password:process.env.WORKBENCH_PASSWORD})})
if (!login.ok) throw new Error(`Login failed (${login.status}).`)
const cookie = login.headers.getSetCookie().map((value)=>value.split(';')[0]).join('; ')
const client = new Client({ baseUrl: origin, headers: { origin,cookie } })
const status = await (await client.fetch('/eve/v1/workbench/status')).json() as {provider:string;models:{id:string;available:boolean}[];sources:{embedded:number}}
if(status.provider==='fixture') throw new Error('Live evaluation requires the real agent, not the test fixture.')
if (!status.sources.embedded) throw new Error('Index the corpus with embedding credentials before evaluating hybrid RAG.')
const retrieval=await client.fetch('/eve/v1/workbench/search',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query:'Field label'})})
if(!retrieval.ok || (await retrieval.json()).mode!=='hybrid') throw new Error('Hybrid retrieval must work before evaluating model answers.')
const reports = []
for (const model of status.models.filter((model)=>model.available)) {
  const { session } = await client.sessions.create()
  const selected = await client.fetch(`/eve/v1/workbench/sessions/${session.id}/model`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({modelId:model.id})})
  if (!selected.ok) throw new Error(`Unable to select ${model.id}.`)
  const started = performance.now()
  const delivery = await session.send('Use Rillmark documentation to create a settings screen with an email field and a notification switch. Cite the guidance supporting the controls you choose.')
  const result = await delivery.result({signal:AbortSignal.timeout(180000)})
  const draft = await (await client.fetch(`/eve/v1/workbench/drafts/${session.id}`)).json() as {current:{revision:number}|null}
  const cited = /\/eve\/v1\/workbench\/sources\/[a-f0-9]{24}/.test(result.reply ?? '')
  const calls = await (await client.fetch(`/eve/v1/workbench/sessions/${session.id}/runs`)).json() as ModelCall[]
  const passed = result.status === 'completed' && Boolean(draft.current) && cited && calls.some((call)=>call.actualModel)
  reports.push({modelId:model.id,sessionId:session.id,elapsedMs:Math.round(performance.now()-started),outcome:result.outcome,revision:draft.current?.revision,cited,calls,reportedChatCostUsd:calls.length&&calls.every((call)=>call.costUsd!==null)?calls.reduce((sum,call)=>sum+call.costUsd!,0):null,passed})
}
await mkdir('test-results',{recursive:true})
await writeFile('test-results/live-model-evaluation.json',JSON.stringify({at:new Date().toISOString(),reports},null,2))
console.log(JSON.stringify(reports,null,2))
if (!reports.length || reports.some((report)=>!report.passed)) process.exitCode=1
