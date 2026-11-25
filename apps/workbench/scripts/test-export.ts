import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { exportReact, starterDraft } from '../lib/draft'
const scratch = await mkdtemp(path.resolve('.export-test-'))
try {
  const files = []
  for (const template of ['settings','form','dashboard'] as const) {
    const draft = starterDraft(template)
    if (template === 'form') { draft.title = '</h2><script>alert("x")</script>'; draft.fields.push({id:'notes',label:'Notes',kind:'textarea',description:'Long text',required:false},{id:'email',label:'Email',kind:'email',description:'',required:true}) }
    const file = path.join(scratch,`${template}.tsx`); files.push(file)
    await writeFile(file,exportReact(draft))
  }
  const result = spawnSync(path.resolve('node_modules/.bin/tsc'),['--ignoreConfig','--noEmit','--strict','--skipLibCheck','--types','vite/client','--jsx','react-jsx','--module','ESNext','--moduleResolution','Bundler','--target','ES2022',...files],{stdio:'inherit'})
  if (result.status !== 0) throw new Error('Exported React did not compile against the real package.')
  console.log('All three exported templates compile, including adversarial text and each supported control.')
} finally { await rm(scratch,{recursive:true,force:true}) }
