import { readFile } from 'node:fs/promises'
import path from 'node:path'
export interface Source { id: string; path: string; title: string; version: string; content: string; contentHash: string }
export async function readData<T>(name: 'corpus' | 'contracts' | 'tokens'): Promise<T> {
  return JSON.parse(await readFile(path.join(process.env.WORKBENCH_DATA_DIR ?? path.join(process.cwd(), 'data'), `${name}.json`), 'utf8')) as T
}
export async function componentContract(name: string) {
  const contracts = await readData<Array<{ name: string; [key: string]: unknown }>>('contracts')
  return contracts.find((entry) => entry.name === name) ?? { error: 'Unknown component', available: contracts.map((entry) => entry.name) }
}
