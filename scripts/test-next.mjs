import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { chromium, expect } from '@playwright/test'
const root=process.cwd(),scratch=await fs.mkdtemp(path.join(os.tmpdir(),'rillmark-next-')),app=path.join(scratch,'app')
const run=(cmd,args,cwd=app)=>{
  const r=spawnSync(cmd,args,{cwd,encoding:'utf8',timeout:300000,env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}})
  if(r.error||r.status!==0) throw new Error(`${cmd} failed: ${r.error??''}\n${r.stdout}\n${r.stderr}`)
  return r.stdout
}
let server,browser
try {
  await fs.cp(path.join(root,'fixtures/next-consumer'),app,{recursive:true})
  const packed=JSON.parse(run('npm',['pack',path.join(root,'packages/rillmark'),'--json','--pack-destination',scratch],root))[0]
  const manifest=JSON.parse(await fs.readFile(path.join(app,'package.json'),'utf8'))
  manifest.dependencies.rillmark=`file:${path.join(scratch,packed.filename)}`
  await fs.writeFile(path.join(app,'package.json'),JSON.stringify(manifest,null,2))
  run('npm',['install','--no-audit','--no-fund'])
  assert(!(await fs.lstat(path.join(app,'node_modules/rillmark'))).isSymbolicLink())
  console.log(run('npm',['run','build']))
  server=spawn(process.execPath,[path.join(app,'node_modules/next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','5183'],{cwd:app,stdio:'pipe',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}})
  let output='';server.stdout.on('data',data=>{output+=data});server.stderr.on('data',data=>{output+=data})
  for(let n=0;;n++) {
    if(n===100||server.exitCode!==null) throw new Error(`Next server did not start: ${output}`)
    try {if((await fetch('http://127.0.0.1:5183')).ok) break} catch { /* Wait for the owned server. */ }
    await new Promise(resolve=>setTimeout(resolve,100))
  }
  const html=await (await fetch('http://127.0.0.1:5183')).text();assert(html.includes('Server-rendered card'))
  browser=await chromium.launch({headless:true})
  const page=await browser.newPage();const errors=[]
  page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
  await page.goto('http://127.0.0.1:5183')
  await page.getByText('Workspace',{exact:true}).click();await expect(page.getByRole('textbox',{name:'Workspace',exact:true})).toBeFocused()
  await page.getByRole('combobox',{name:'Project lead'}).fill('Maya');await page.keyboard.press('Enter')
  await expect(page.getByRole('combobox',{name:'Project lead'})).toHaveValue('Maya Chen')
  await page.getByRole('button',{name:'Save workspace'}).click();await expect(page.getByRole('status')).toHaveText('Workspace saved.')
  const trigger=page.getByRole('button',{name:'Review workspace'});await trigger.click();await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape');await expect(trigger).toBeFocused()
  await expect(page.getByRole('button',{name:'Save workspace'})).toHaveCSS('min-height','44px')
  const dashboardHtml=await (await fetch('http://127.0.0.1:5183/dashboard')).text()
  assert(dashboardHtml.includes('Estuary identity'),'Dashboard rows must server-render')
  await page.goto('http://127.0.0.1:5183/dashboard')
  await page.getByRole('searchbox').fill('Fieldnotes')
  await expect(page.getByText('Fieldnotes platform')).toBeVisible()
  await expect(page.getByText('Estuary identity')).toHaveCount(0)
  await page.setViewportSize({width:390,height:844})
  await page.getByRole('button',{name:'Open workspace navigation'}).click()
  await page.getByRole('dialog').getByRole('link',{name:'Archive',exact:true}).click()
  await expect(page.getByRole('heading',{name:'The work we’ve put away.'})).toBeVisible()
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Packed dashboard must reflow')
  assert.deepEqual(errors,[])
  await fs.mkdir('evidence/next-consumer',{recursive:true})
  await page.screenshot({path:'evidence/next-consumer/next.png',fullPage:true})
  await fs.writeFile('evidence/next-consumer/result.json',JSON.stringify({next:manifest.dependencies.next,package:packed.version,integrity:packed.integrity,serverRendered:true,hydrated:true,errors},null,2))
  console.log('Packed Next consumer passed: production build, server rendering, hydration, forms, portals, dashboard, DataTable, AppShell and styling.')
} finally {
  await browser?.close();server?.kill('SIGTERM')
  if(server&&server.exitCode===null) await new Promise(resolve=>server.once('exit',resolve))
  await fs.rm(scratch,{recursive:true,force:true})
}
