import fs from 'node:fs/promises'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
const root=process.cwd(),snapshots=path.join(root,'tests/visual/snapshots'),results=path.join(root,'evidence/visual')
await fs.mkdir(snapshots,{recursive:true});await fs.mkdir(results,{recursive:true})
const update=process.argv.includes('--update')
const run=(args)=>{const r=spawnSync('docker',args,{stdio:'inherit',timeout:900000});if(r.error||r.status!==0)throw new Error(`Visual verification failed (${r.status}): ${r.error??''}`)}
run(['build','--platform','linux/amd64','-f','deploy/verification/Dockerfile','-t','rillmark-visual:local','.'])
run(['run','--rm','--platform','linux/amd64','--ipc=host',
  '--mount',`type=bind,source=${snapshots},target=/workspace/tests/visual/snapshots${update?'':',readonly'}`,
  '--mount',`type=bind,source=${results},target=/workspace/test-results`,
  'rillmark-visual:local','npx','playwright','test','--config','playwright.visual.config.ts',...(update?['--update-snapshots=all']:[])])
