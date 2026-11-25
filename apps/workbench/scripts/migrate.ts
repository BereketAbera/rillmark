import { readFile } from 'node:fs/promises'
import { database } from '../lib/database'
await database().query(await readFile(new URL('../migrations/001-workbench.sql', import.meta.url), 'utf8'))
await database().end()
console.log('Workbench database is ready.')
