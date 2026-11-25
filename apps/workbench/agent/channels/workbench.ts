import { defineChannel, GET as createGET, POST as createPOST } from 'eve/channels'
import { HttpError } from 'eve/channels/auth'
import { z } from 'zod'
import { requireOwner, boundedJson, checkOrigin, loginCookie, logoutCookie, authenticated, limit } from '../../lib/auth'
import { sessionIdSchema, mutationSchema, exportReact } from '../../lib/draft'

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(data, { status, headers: { 'cache-control': 'no-store', ...headers } })
const protect = requireOwner
function handleError(error: unknown) {
  if (error instanceof z.ZodError) return json({ error: 'Invalid request.', issues: error.issues.map((issue) => issue.message) }, 400)
  if (error instanceof Error && error.name === 'ConflictError') return json({ error: error.message }, 409)
  throw error
}
function guarded(handler: Parameters<typeof createGET>[1]): Parameters<typeof createGET>[1] {
  return async (...args) => {
    try { return await handler(...args) }
    catch (error) {
      if (HttpError.is(error)) return error.response
      if (error instanceof z.ZodError) return json({ error: 'Invalid request.', issues: error.issues.map((issue) => issue.message) }, 400)
      console.error(JSON.stringify({ event: 'workbench.request.failed', kind: error instanceof Error ? error.name : 'unknown' }))
      return json({ error: 'The workspace could not complete this request. Try again.' }, 500)
    }
  }
}
const GET = (path: string, handler: Parameters<typeof createGET>[1]) => createGET(path, guarded(handler))
const POST = (path: string, handler: Parameters<typeof createPOST>[1]) => createPOST(path, guarded(handler))
export function workbenchChannel({ fixture = false } = {}) { return defineChannel({ routes: [
  GET('/eve/v1/workbench/status', async (request) => {
    const { database } = await import('../../lib/database')
    const signedIn = authenticated(request)
    if (!signedIn) return json({ authenticated: false })
    const { embeddingConfiguration } = await import('../../lib/retrieval')
    const sources = await database().query('SELECT count(*)::int AS count,count(embedding) FILTER (WHERE embedding_model=$1)::int AS embedded FROM wb_sources WHERE active',[embeddingConfiguration().identity])
    const { modelOptions, modelAvailable, defaultModel } = await import('../../lib/models')
    const models = modelOptions().map((model) => ({ id: model.id, label: model.label, provider: model.provider, automatic: Boolean(model.routing), available: fixture || modelAvailable(model) }))
    return json({ authenticated: true, provider: fixture ? 'fixture' : defaultModel().provider, configured: fixture || models.some((model) => model.available), models, defaultModel: defaultModel().id, sources: sources.rows[0] })
  }),
  POST('/eve/v1/workbench/login', async (request) => {
    checkOrigin(request); limit('login', 10)
    const parsed = z.object({ password: z.string().max(256) }).strict().safeParse(await boundedJson(request, 1024))
    if (!parsed.success) return json({ error: 'Enter a workspace password.' }, 400)
    const body = parsed.data
    const cookie = loginCookie(body.password)
    return cookie ? json({ ok: true }, 200, { 'set-cookie': cookie }) : json({ error: 'Incorrect workspace password.' }, 401)
  }),
  POST('/eve/v1/workbench/logout', async (request) => { checkOrigin(request); return json({ ok: true }, 200, { 'set-cookie': logoutCookie }) }),
  GET('/eve/v1/workbench/sessions', async (request) => { await protect(request); const { database } = await import('../../lib/database'); return json((await database().query('SELECT id,title,updated_at FROM wb_sessions ORDER BY updated_at DESC LIMIT 100')).rows) }),
  POST('/eve/v1/workbench/sessions/:id', async (request, { params }) => {
    await protect(request)
    try {
      const id = sessionIdSchema.parse(params.id)
      const body = z.object({ title: z.string().trim().min(1).max(100) }).strict().parse(await boundedJson(request))
      const { database } = await import('../../lib/database')
      await database().query('INSERT INTO wb_sessions(id,title) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,updated_at=now()', [id, body.title])
      return json({ ok: true })
    } catch (error) { return handleError(error) }
  }),
  GET('/eve/v1/workbench/sessions/:id/model', async (request, { params }) => {
    await protect(request)
    const { database } = await import('../../lib/database')
    const { defaultModel } = await import('../../lib/models')
    const result = await database().query('SELECT model_id FROM wb_sessions WHERE id=$1', [sessionIdSchema.parse(params.id)])
    return json({ modelId: result.rows[0]?.model_id ?? defaultModel().id })
  }),
  GET('/eve/v1/workbench/sessions/:id/runs', async (request, {params}) => {
    await protect(request)
    const { database } = await import('../../lib/database')
    const result = await database().query('SELECT payload FROM wb_model_calls WHERE session_id=$1 ORDER BY started_at DESC LIMIT 30',[sessionIdSchema.parse(params.id)])
    return json(result.rows.map((row) => row.payload))
  }),
  POST('/eve/v1/workbench/sessions/:id/model', async (request, { params }) => {
    await protect(request)
    try {
      const { modelId } = z.object({ modelId: z.string().max(60) }).strict().parse(await boundedJson(request))
      const { modelOptions, modelAvailable } = await import('../../lib/models')
      const choice = modelOptions().find((option) => option.id === modelId)
      if (!choice || (!fixture && !modelAvailable(choice))) return json({ error: 'This model is not configured on the server.' }, 400)
      const { database } = await import('../../lib/database')
      await database().query('INSERT INTO wb_sessions(id,model_id) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET model_id=EXCLUDED.model_id', [sessionIdSchema.parse(params.id), choice.id])
      return json({ modelId: choice.id })
    } catch (error) { return handleError(error) }
  }),
  GET('/eve/v1/workbench/drafts/:id', async (request, { params }) => {
    await protect(request)
    const { getDraft, database } = await import('../../lib/database')
    const id = sessionIdSchema.parse(params.id)
    const history = await database().query('SELECT revision,summary,created_at FROM wb_revisions WHERE session_id=$1 ORDER BY revision DESC LIMIT 50', [id])
    return json({ current: await getDraft(id), history: history.rows })
  }),
  POST('/eve/v1/workbench/drafts/:id', async (request, { params }) => {
    await protect(request)
    try {
      const body = mutationSchema.extend({ operationId: z.string().uuid() }).parse(await boundedJson(request))
      const { saveDraft } = await import('../../lib/database')
      return json(await saveDraft(sessionIdSchema.parse(params.id), body.expectedRevision, body.draft, body.summary, body.operationId))
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('The draft changed')) return json({ error: error.message }, 409)
      return handleError(error)
    }
  }),
  POST('/eve/v1/workbench/drafts/:id/restore', async (request, { params }) => {
    await protect(request)
    const body = z.object({ revision: z.number().int().positive(), expectedRevision: z.number().int().positive(), operationId: z.string().uuid() }).strict().parse(await boundedJson(request))
    const id = sessionIdSchema.parse(params.id)
    const { database, saveDraft } = await import('../../lib/database')
    const previous = await database().query('SELECT draft FROM wb_revisions WHERE session_id=$1 AND revision=$2', [id, body.revision])
    if (!previous.rows[0]) throw new HttpError(404, { message: 'Revision not found.' })
    try { return json(await saveDraft(id, body.expectedRevision, previous.rows[0].draft, `Restored revision ${body.revision}`, body.operationId)) }
    catch (error) { if (error instanceof Error && error.message.startsWith('The draft changed')) return json({ error: error.message },409); throw error }
  }),
  GET('/eve/v1/workbench/drafts/:id/export', async (request, { params }) => {
    await protect(request)
    const { getDraft } = await import('../../lib/database')
    const current = await getDraft(sessionIdSchema.parse(params.id))
    if (!current) throw new HttpError(404, { message: 'Create a screen first.' })
    return new Response(exportReact(current.draft), { headers: { 'content-type': 'text/plain; charset=utf-8', 'content-disposition': 'attachment; filename="GeneratedScreen.tsx"', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
  }),
  GET('/eve/v1/workbench/sources/:id', async (request, { params }) => {
    await protect(request)
    const { database } = await import('../../lib/database')
    const source = await database().query('SELECT id,path,title,version,content,indexed_at FROM wb_sources WHERE id=$1', [z.string().regex(/^[a-f0-9]{24}$/).parse(params.id)])
    return source.rows[0] ? json(source.rows[0]) : json({ error: 'This source is no longer in the current index.' }, 404)
  }),
  POST('/eve/v1/workbench/search', async (request) => {
    await protect(request)
    const { query } = z.object({ query: z.string().min(2).max(500) }).strict().parse(await boundedJson(request))
    const { searchGuidance } = await import('../../lib/retrieval')
    return json(await searchGuidance(query, request.signal))
  }),
] }) }
export default workbenchChannel()
