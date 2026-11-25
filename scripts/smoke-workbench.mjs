import { spawnSync } from 'node:child_process'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const appImage = process.argv[2], webImage = process.argv[3]
assert(appImage && webImage, 'Usage: node scripts/smoke-workbench.mjs APP_IMAGE WEB_IMAGE')
const prefix = `rillmark-smoke-${Date.now()}`, app = `${prefix}-app`, web = `${prefix}-web`, db = `${prefix}-db`
const scratch = await mkdtemp(path.join(tmpdir(),'rillmark-smoke-'))
const origin = 'http://127.0.0.1:5290'
const docker = (...args) => {
  const result = spawnSync('docker',args,{ encoding:'utf8',timeout:180000 })
  if (result.status !== 0) throw new Error(`docker ${args[0]} failed: ${result.stderr}`)
  return result.stdout.trim()
}
const delay = (ms) => new Promise((resolve) => setTimeout(resolve,ms))
const wait = async (fn) => { for(let i=0;i<90;i++) { try { if(await fn()) return } catch { /* Retry transient startup errors. */ } await delay(1000) } throw new Error('Service did not become ready.') }
const env = path.join(scratch,'test.env')
await writeFile(env,`APP_ORIGIN=${origin}\nDATABASE_URL=postgres://workbench:smoke-password@${db}:5432/workbench\nSESSION_SECRET=${randomUUID()}${randomUUID()}\nWORKBENCH_PASSWORD=only-for-smoke-tests\n`,{mode:0o600})
let cookies = ''
const request = (pathname,body,auth = true) => fetch(`${origin}${pathname}`,{ method:body===undefined?'GET':'POST', headers:{origin,...(auth?{cookie:cookies}:{}),...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000) })
try {
  docker('network','create',prefix)
  docker('volume','create',`${prefix}-sessions`)
  docker('run','-d','--name',db,'--network',prefix,'-e','POSTGRES_DB=workbench','-e','POSTGRES_USER=workbench','-e','POSTGRES_PASSWORD=smoke-password','pgvector/pgvector:pg17@sha256:b513c48566e4777cd3370451400000c78eda6a08131d68f4c31d4a76f27bd8fd')
  await wait(()=>{docker('exec',db,'pg_isready','-U','workbench','-d','workbench');return true})
  for(const command of ['db:migrate','index']) docker('run','--rm','--network',prefix,'--env-file',env,appImage,'npm','run',command)
  docker('run','-d','--name',app,'--network',prefix,'--network-alias','app','--env-file',env,'--mount',`type=volume,source=${prefix}-sessions,target=/app/apps/workbench/.eve/.workflow-data`,appImage)
  docker('run','-d','--name',web,'--network',prefix,'-e','WORKBENCH_SITE=:8080','-p','127.0.0.1:5290:8080',webImage)
  await wait(async()=> (await request('/eve/v1/health',undefined,false)).ok)
  assert.equal((await request('/eve/v1/workbench/sessions',undefined,false)).status,401)
  assert.equal((await request('/.well-known/workflow/v1/flow',{},false)).status,404)
  const login = await request('/eve/v1/workbench/login',{password:'only-for-smoke-tests'},false)
  assert.equal(login.status,200); cookies=login.headers.getSetCookie().map(value=>value.split(';')[0]).join('; ')
  const created = await request('/eve/v1/session',{})
  assert(created.ok,`Session creation returned ${created.status}: ${created.ok ? '' : await created.text()}`)
  const {sessionId} = await created.json(); assert(sessionId)
  // Caddy can forward an empty POST as a zero-byte stream rather than a null body.
  const empty = await fetch(`${origin}/eve/v1/session`,{method:'POST',headers:{origin,cookie:cookies}})
  assert(empty.ok,`Empty session request returned ${empty.status}`)
  const emptySession = await empty.json()
  assert((await fetch(`${origin}/eve/v1/session/${emptySession.sessionId}/cancel`,{method:'POST',headers:{origin,cookie:cookies}})).ok)
  const draft = {template:'form',title:'Container persistence',description:'Verified in the real image.',preset:'fieldnotes',fields:[],metrics:[]}
  const saved = await request(`/eve/v1/workbench/drafts/${sessionId}`,{draft,expectedRevision:0,summary:'Smoke check',operationId:randomUUID()})
  assert.equal(saved.status,200)
  const search = await (await request('/eve/v1/workbench/search',{query:'Field label'})).json()
  assert.equal(search.mode,'keyword'); assert(search.sources.length>0)
  assert.match(await (await request(`/eve/v1/workbench/drafts/${sessionId}/export`)).text(),/Container persistence/)
  docker('restart',app)
  await wait(async()=> (await request('/eve/v1/health')).ok)
  const restored = await (await request(`/eve/v1/workbench/drafts/${sessionId}`)).json()
  assert.equal(restored.current.revision,1)
  assert.equal(restored.current.draft.title,'Container persistence')
  const stream = await request(`/eve/v1/session/${sessionId}/stream?follow=false`)
  assert.equal(stream.status,200); await stream.body?.cancel()
  assert.equal((await request('/')).headers.get('x-content-type-options'),'nosniff')
  console.log('Container smoke passed: auth, blocked callbacks, migration, retrieval, export, and persistence after restart.')
} catch(error) {
  for(const name of [app,web]) { const logs=spawnSync('docker',['logs','--tail','40',name],{encoding:'utf8'}); console.error(logs.stdout,logs.stderr) }
  throw error
} finally {
  for(const name of [app,web,db]) spawnSync('docker',['rm','-f',name],{stdio:'ignore'})
  spawnSync('docker',['volume','rm',`${prefix}-sessions`],{stdio:'ignore'})
  spawnSync('docker',['network','rm',prefix],{stdio:'ignore'})
  await rm(scratch,{recursive:true,force:true})
}
