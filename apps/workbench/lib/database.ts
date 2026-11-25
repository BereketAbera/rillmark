import pg from 'pg'
import { draftSchema, type DraftRevision, type ScreenDraft } from './draft'

const state = globalThis as typeof globalThis & { workbenchPool?: pg.Pool }
export function database() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.')
  return state.workbenchPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 5000, statement_timeout: 15000 })
}
export class ConflictError extends Error { name = 'ConflictError' }
export async function getDraft(sessionId: string): Promise<DraftRevision | null> {
  const result = await database().query('SELECT revision, draft, created_at, summary FROM wb_revisions WHERE session_id=$1 ORDER BY revision DESC LIMIT 1', [sessionId])
  const row = result.rows[0]
  return row ? { revision: row.revision, draft: draftSchema.parse(row.draft), createdAt: row.created_at.toISOString(), summary: row.summary } : null
}
export async function saveDraft(sessionId: string, expectedRevision: number, draft: ScreenDraft, summary: string, operationId: string): Promise<DraftRevision> {
  const validated = draftSchema.parse(draft)
  const client = await database().connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [sessionId])
    const previous = await client.query('SELECT revision, draft, created_at, summary FROM wb_revisions WHERE session_id=$1 AND operation_id=$2', [sessionId, operationId])
    if (previous.rows[0]) {
      await client.query('COMMIT')
      const row = previous.rows[0]
      return { revision: row.revision, draft: draftSchema.parse(row.draft), createdAt: row.created_at.toISOString(), summary: row.summary }
    }
    const result = await client.query('SELECT COALESCE(MAX(revision),0)::int AS revision FROM wb_revisions WHERE session_id=$1', [sessionId])
    if (result.rows[0].revision !== expectedRevision) throw new ConflictError('The draft changed. Read the latest revision before editing.')
    await client.query('INSERT INTO wb_sessions(id,title) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET updated_at=now()', [sessionId, validated.title])
    const inserted = await client.query('INSERT INTO wb_revisions(session_id,revision,draft,summary,operation_id) VALUES($1,$2,$3,$4,$5) RETURNING created_at', [sessionId, expectedRevision + 1, JSON.stringify(validated), summary, operationId])
    await client.query('COMMIT')
    return { revision: expectedRevision + 1, draft: validated, createdAt: inserted.rows[0].created_at.toISOString(), summary }
  } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
}
