import { createHmac, createHash, timingSafeEqual, randomUUID } from 'node:crypto'
import { ForbiddenError, HttpError, type AuthFn } from 'eve/channels/auth'

const COOKIE = 'rillmark_session'
function settings() {
  const origin = process.env.APP_ORIGIN
  const secret = process.env.SESSION_SECRET
  const password = process.env.WORKBENCH_PASSWORD
  if (!origin || !secret || secret.length < 32 || !password || password.length < 16) throw new HttpError(503, { message: 'Configure APP_ORIGIN, SESSION_SECRET (32+ characters), and WORKBENCH_PASSWORD (16+ characters).' })
  if (secret.startsWith('replace-') || password.startsWith('replace-')) throw new HttpError(503, { message: 'Replace the example workspace secrets before signing in.' })
  return { origin: new URL(origin).origin, secret, password }
}
function equal(a: string, b: string) { return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest()) }
export function checkOrigin(request: Request) {
  if (request.method !== 'GET' && request.method !== 'HEAD' && request.headers.get('origin') !== settings().origin) throw new ForbiddenError({ message: 'This action must originate from the Workbench.' })
}
export function authenticated(request: Request): boolean {
  const { secret } = settings()
  const value = request.headers.get('cookie')?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
  if (!value || value.length > 300) return false
  const [expires, nonce, signature, extra] = value.split('.')
  if (extra || !expires || !nonce || !signature || !Number.isSafeInteger(Number(expires)) || Number(expires) < Date.now()) return false
  return equal(signature, createHmac('sha256', secret).update(`${expires}.${nonce}`).digest('base64url'))
}
export function loginCookie(password: string): string | null {
  const config = settings()
  if (!equal(password, config.password)) return null
  const payload = `${Date.now() + 12 * 60 * 60 * 1000}.${randomUUID()}`
  const signature = createHmac('sha256', config.secret).update(payload).digest('base64url')
  return `${COOKIE}=${payload}.${signature}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${config.origin.startsWith('https:') ? '; Secure' : ''}`
}
export const logoutCookie = `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`

export async function boundedJson(request: Request, maxBytes = 32768, allowEmpty = false): Promise<unknown> {
  const isJson = request.headers.get('content-type')?.startsWith('application/json')
  if (!allowEmpty && !isJson) throw new HttpError(415, { message: 'Expected application/json.' })
  const reader = request.body?.getReader()
  if (!reader) {
    if (allowEmpty) return {}
    throw new HttpError(400, { message: 'A JSON body is required.' })
  }
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const next = await reader.read()
      if (next.done) break
      size += next.value.byteLength
      if (size > maxBytes) { await reader.cancel(); throw new HttpError(413, { message: 'Request is too large.' }) }
      chunks.push(next.value)
    }
    if (!size && allowEmpty) return {}
    if (!isJson) throw new HttpError(415, { message: 'Expected application/json.' })
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, { message: 'Invalid JSON.' })
  } finally { reader.releaseLock() }
}

// One owner workspace. Limits bound accidental loops and brute force on this single-process deployment.
const globalRate = globalThis as typeof globalThis & { workbenchRate?: Map<string, { count: number; expires: number }> }
export function limit(key: string, maximum: number, windowMs = 60000) {
  const entries = globalRate.workbenchRate ??= new Map()
  const now = Date.now()
  for (const [id, entry] of entries) if (entry.expires < now) entries.delete(id)
  const entry = entries.get(key) ?? { count: 0, expires: now + windowMs }
  if (++entry.count > maximum) throw new HttpError(429, { message: 'Too many requests. Try again shortly.' })
  entries.set(key, entry)
}
export const ownerAuth: AuthFn<Request> = async (request) => {
  checkOrigin(request)
  if (!authenticated(request)) return null
  if (request.method === 'POST') {
    limit('owner-writes', 90)
    // eve's prewarm and control requests may have no body.
    const parsed = await boundedJson(request.clone(), 32768, true)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError(400, { message: 'Expected a JSON object.' })
    const body = parsed as Record<string, unknown>
    if (body.message !== undefined && (typeof body.message !== 'string' || body.message.length > 8000 || !body.message.trim())) throw new HttpError(400, { message: 'Send a text message between 1 and 8000 characters.' })
    if (!new URL(request.url).pathname.startsWith('/eve/v1/workbench/')) {
      const allowed = new Set(['message', 'answers', 'turnPolicy', 'inbox', 'turnId'])
      if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, { message: 'Only text messages and session controls are supported.' })
    }
  }
  return { authenticator: 'rillmark-owner', principalId: 'owner', principalType: 'user', attributes: {} }
}
export async function requireOwner(request: Request) {
  const result = await ownerAuth(request)
  if (!result) throw new HttpError(401, { message: 'Sign in to continue.' })
  return result
}
