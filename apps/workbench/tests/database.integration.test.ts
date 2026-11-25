import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { embed, embedMany } from 'ai'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { database, getDraft, saveDraft } from '../lib/database'
import { starterDraft } from '../lib/draft'
import { refreshIndex, searchGuidance } from '../lib/retrieval'
import { sessionModel, turnModel } from '../lib/models'
import { recordModelCall } from '../lib/model-calls'

vi.mock('ai', async (original) => ({ ...await original<typeof import('ai')>(), embed: vi.fn(), embedMany: vi.fn() }))

const enabled = Boolean(process.env.TEST_DATABASE_URL)
const ids: string[] = []
describe.runIf(enabled)('PostgreSQL and retrieval integration', () => {
  beforeAll(async () => {
    const url = new URL(process.env.TEST_DATABASE_URL!)
    if (!url.pathname.endsWith('_test')) throw new Error('TEST_DATABASE_URL must use a dedicated database ending in _test.')
    process.env.DATABASE_URL = url.toString()
    // Never consume model credentials in deterministic database tests.
    delete process.env.OPENAI_API_KEY; delete process.env.AI_GATEWAY_API_KEY; delete process.env.ANTHROPIC_API_KEY; delete process.env.OPENROUTER_API_KEY
    process.env.EMBEDDING_PROVIDER='openai'
    await database().query(await readFile(new URL('../migrations/001-workbench.sql', import.meta.url), 'utf8'))
    await refreshIndex()
  })
  afterAll(async () => {
    await database().query('DELETE FROM wb_model_calls WHERE session_id = ANY($1::text[])', [ids])
    await database().query('DELETE FROM wb_turn_models WHERE session_id = ANY($1::text[])', [ids])
    await database().query('DELETE FROM wb_revisions WHERE session_id = ANY($1::text[])', [ids])
    await database().query('DELETE FROM wb_sessions WHERE id = ANY($1::text[])', [ids])
    await database().end()
  })
  it('serializes concurrent edits, retries idempotently, and restores as a new revision', async () => {
    const id = `test-${randomUUID()}`; ids.push(id)
    const operation = randomUUID(), draft = starterDraft('settings')
    const results = await Promise.all([saveDraft(id,0,draft,'First',operation), saveDraft(id,0,draft,'First',operation)])
    expect(results.map((result) => result.revision)).toEqual([1,1])
    const competing = await Promise.allSettled([saveDraft(id,1,{ ...draft, title:'A' },'Edit A',randomUUID()), saveDraft(id,1,{ ...draft, title:'B' },'Edit B',randomUUID())])
    expect(competing.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
    expect(competing.filter((result) => result.status === 'rejected')).toHaveLength(1)
    expect((await saveDraft(id,2,draft,'Restore',randomUUID())).revision).toBe(3)
    expect((await getDraft(id))?.draft.title).toBe(draft.title)
  })
  it('retrieves the expected component for a labeled documentation evaluation set', async () => {
    const cases = [ ['combobox keyboard', 'combobox'], ['Field label', 'field'], ['Dialog focus', 'dialog'], ['progress indeterminate', 'progress'], ['ChatComposer Shift', 'chat-composer'], ['tooltip focusable', 'tooltip'] ]
    for (const [query, name] of cases) {
      const result = await searchGuidance(query, undefined, true)
      expect(result.mode).toBe('keyword')
      expect(result.sources.some((source) => source.path === `public/docs/components/${name}.md`), query).toBe(true)
    }
    expect((await searchGuidance('zxqvnonexistentterm',undefined,true)).sources).toHaveLength(0)
  })
  it('retains archived citation passages while excluding them from current retrieval', async () => {
    const id = 'abcdefabcdefabcdefabcdef'
    await database().query('INSERT INTO wb_sources(id,path,title,version,content,content_hash) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO UPDATE SET active=true', [id,'test/old.md','Old source','0.0.1','historicneedle','oldhash'])
    await refreshIndex()
    expect((await database().query('SELECT active,content FROM wb_sources WHERE id=$1', [id])).rows[0]).toEqual({ active:false, content:'historicneedle' })
    expect((await searchGuidance('historicneedle',undefined,true)).sources).toHaveLength(0)
    await database().query('DELETE FROM wb_sources WHERE id=$1', [id])
  })
  it('fuses real vector and keyword queries, caches embeddings, and preserves the index on provider failure', async () => {
    // Synthetic vectors verify the PostgreSQL/provider boundary, not semantic quality.
    process.env.OPENAI_API_KEY = 'fixture-only'
    process.env.EMBEDDING_MODEL = 'fixture-embedding'
    vi.mocked(embedMany).mockImplementation(async ({ values }) => ({ embeddings: values.map(() => [1,0,0]) }) as Awaited<ReturnType<typeof embedMany>>)
    vi.mocked(embed).mockResolvedValue({ embedding:[0,1,0] } as Awaited<ReturnType<typeof embed>>)
    const sourceIds = ['fixture-semantic', 'fixture-wrong-model']
    try {
      expect((await refreshIndex()).mode).toBe('hybrid')
      const calls = vi.mocked(embedMany).mock.calls.length
      expect(calls).toBeGreaterThan(0)
      await refreshIndex()
      expect(vi.mocked(embedMany).mock.calls.length).toBe(calls)
      for (const [index, id] of sourceIds.entries()) await database().query(
        'INSERT INTO wb_sources(id,path,title,version,content,content_hash,embedding,embedding_model) VALUES($1,$2,$3,$4,$5,$6,$7::vector,$8)',
        [id,`test/${id}.md`,'Synthetic vector source','test','A passage without lexical overlap.',id,'[0,1,0]',index ? 'different-model' : 'openai:fixture-embedding'])
      const result = await searchGuidance('combobox keyboard')
      expect(result.mode).toBe('hybrid')
      expect(result.sources.some((source) => source.id === sourceIds[0])).toBe(true)
      expect(result.sources.some((source) => source.path.endsWith('/combobox.md'))).toBe(true)
      expect(result.sources.some((source) => source.id === sourceIds[1])).toBe(false)
      expect((await searchGuidance('combobox keyboard',undefined,true)).sources.some((source) => source.id === sourceIds[0])).toBe(false)
      vi.mocked(embed).mockRejectedValueOnce(new Error('Embedding provider unavailable'))
      await expect(searchGuidance('combobox')).rejects.toThrow('Embedding provider unavailable')
      const before = (await database().query('SELECT snapshot FROM wb_index_state')).rows[0]
      process.env.EMBEDDING_MODEL = 'replacement-model'
      vi.mocked(embedMany).mockRejectedValueOnce(new Error('Index provider unavailable'))
      await expect(refreshIndex()).rejects.toThrow('Index provider unavailable')
      expect((await database().query('SELECT snapshot FROM wb_index_state')).rows[0]).toEqual(before)
      expect((await database().query('SELECT count(*)::int AS count FROM wb_sources WHERE embedding_model=$1',['openai:fixture-embedding'])).rows[0].count).toBeGreaterThan(0)
    } finally {
      delete process.env.OPENAI_API_KEY; delete process.env.EMBEDDING_MODEL
      await database().query('DELETE FROM wb_sources WHERE id = ANY($1::text[])',[sourceIds])
      await refreshIndex()
      vi.mocked(embed).mockReset(); vi.mocked(embedMany).mockReset()
    }
  })
  it('uses only the saved, configured model and fails when it is removed', async () => {
    const id = `test-${randomUUID()}`; ids.push(id)
    process.env.WORKBENCH_MODELS = JSON.stringify([{id:'fast',label:'Fast',provider:'openai',model:'test-model'},{id:'careful',label:'Careful',provider:'openai',model:'other-test-model'}])
    process.env.OPENAI_API_KEY = 'fixture-only'
    await database().query('INSERT INTO wb_sessions(id,model_id) VALUES($1,$2)', [id,'fast'])
    expect((await sessionModel(id)).model).toBe('test-model')
    expect((await turnModel(id,'first')).model).toBe('test-model')
    await database().query('UPDATE wb_sessions SET model_id=$2 WHERE id=$1',[id,'careful'])
    expect((await turnModel(id,'first')).model).toBe('test-model')
    expect((await turnModel(id,'second')).model).toBe('other-test-model')
    delete process.env.OPENAI_API_KEY
    await expect(sessionModel(id)).rejects.toThrow('unavailable')
    delete process.env.WORKBENCH_MODELS
  })
  it('pins the Auto policy for a turn and persists reported call metadata without inventing costs', async () => {
    const id=`test-${randomUUID()}`;ids.push(id)
    process.env.OPENROUTER_API_KEY='fixture-only'
    try {
      const choice=await turnModel(id,'auto-turn')
      expect(choice.routing?.costTier).toBe('medium')
      await database().query('INSERT INTO wb_sessions(id,model_id) VALUES($1,$2)',[id,'auto-economy'])
      expect((await turnModel(id,'auto-turn')).routing?.costTier).toBe('medium')
      expect((await turnModel(id,'next-turn')).routing?.costTier).toBe('low')
      const call={id:randomUUID(),sessionId:id,turnId:'auto-turn',selection:choice.label,requestedModel:'openrouter/auto',actualModel:'fixture/model',generationId:'fixture-generation',provider:null,state:'completed' as const,startedAt:new Date().toISOString(),durationMs:100,inputTokens:20,outputTokens:10,costUsd:null}
      await recordModelCall(call);await recordModelCall({...call,durationMs:150})
      const rows=(await database().query('SELECT payload FROM wb_model_calls WHERE session_id=$1',[id])).rows
      expect(rows).toHaveLength(1);expect(rows[0].payload).toMatchObject({actualModel:'fixture/model',durationMs:150,costUsd:null})
    } finally { delete process.env.OPENROUTER_API_KEY }
  })
})
