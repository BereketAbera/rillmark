import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const manifest = JSON.parse(await readFile(path.join(root, 'packages/rillmark/package.json'), 'utf8'))
const sources = []
for (const directory of ['public/docs', 'public/docs/components']) {
  for (const name of (await readdir(path.join(root, directory))).filter((name) => name.endsWith('.md')).sort()) {
    const sourcePath = `${directory}/${name}`
    const content = await readFile(path.join(root, sourcePath), 'utf8')
    const title = content.match(/^# (.+)$/m)?.[1] ?? name
    // Keep each fenced example intact and group by headings; this corpus is deliberately small.
    const parts = content.split(/\n(?=## )/)
    for (const [index, part] of parts.entries()) {
      const section = part.match(/^## (.+)/)?.[1]
      sources.push({ id: hash(`${sourcePath}:${manifest.version}:${index}:${part}`).slice(0,24), path: sourcePath, title: section ? `${title} / ${section}` : title, version: manifest.version, content: part, contentHash: hash(part) })
    }
  }
}
const data = fileURLToPath(new URL('../data/', import.meta.url))
await mkdir(data, { recursive: true })
await writeFile(path.join(data, 'corpus.json'), JSON.stringify({ snapshot: hash(JSON.stringify(sources)), sources }))
const contracts = JSON.parse(await readFile(path.join(root, 'src/generated/catalog.json'), 'utf8'))
await Promise.all(contracts.map(async (contract: { name: string; source?: string }) => { contract.source = await readFile(path.join(root, `packages/rillmark/src/ui/${contract.name}.tsx`), 'utf8') }))
await writeFile(path.join(data, 'contracts.json'), JSON.stringify(contracts))
await writeFile(path.join(data, 'tokens.json'), await readFile(path.join(root, 'tokens.json')))
console.log(`Prepared ${sources.length} versioned source passages.`)
