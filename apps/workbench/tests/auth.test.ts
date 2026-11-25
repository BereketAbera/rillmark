import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import { authenticated, loginCookie, checkOrigin, boundedJson, ownerAuth, requireOwner } from '../lib/auth'
beforeEach(() => { vi.stubEnv('APP_ORIGIN','http://localhost:5180'); vi.stubEnv('SESSION_SECRET','test-secret-with-more-than-32-characters'); vi.stubEnv('WORKBENCH_PASSWORD','test-password-with-enough-characters') })
afterEach(() => vi.unstubAllEnvs())
it('blocks custom routes when no owner session is present', async () => {
  await expect(requireOwner(new Request('http://localhost:5180/eve/v1/workbench/sessions'))).rejects.toThrow('Sign in')
})
it('rejects forged and expired cookies and uses HttpOnly, strict cookies', () => {
  expect(loginCookie('incorrect')).toBeNull()
  const cookie = loginCookie('test-password-with-enough-characters')!
  expect(cookie).toContain('HttpOnly; SameSite=Strict')
  expect(authenticated(new Request('http://localhost:5180', { headers: { cookie } }))).toBe(true)
  expect(authenticated(new Request('http://localhost:5180', { headers: { cookie: cookie.replace('rillmark_session=', 'rillmark_session=x') } }))).toBe(false)
  vi.useFakeTimers(); vi.setSystemTime(Date.now() + 13*60*60*1000)
  expect(authenticated(new Request('http://localhost:5180', { headers: { cookie } }))).toBe(false)
  vi.useRealTimers()
})
it('rejects cross-origin writes and oversized actual bodies', async () => {
  expect(() => checkOrigin(new Request('http://localhost:5180', { method: 'POST', headers: { origin: 'https://attacker.invalid' } }))).toThrow()
  await expect(boundedJson(new Request('http://localhost:5180', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'x'.repeat(2000) }) }), 1000)).rejects.toThrow()
})
it('permits prewarm and text but rejects client-provided tool stubs and history', async () => {
  const headers = { cookie: loginCookie('test-password-with-enough-characters')!, origin: 'http://localhost:5180', 'content-type': 'application/json' }
  await expect(ownerAuth(new Request('http://localhost:5180/eve/v1/session', { method: 'POST', headers }))).resolves.toMatchObject({ principalId: 'owner' })
  const proxyHeaders = { cookie: headers.cookie, origin: headers.origin }
  await expect(ownerAuth(new Request('http://localhost:5180/eve/v1/session', { method:'POST', headers:proxyHeaders, body:new Uint8Array(0) }))).resolves.toMatchObject({ principalId:'owner' })
  await expect(ownerAuth(new Request('http://localhost:5180/eve/v1/session', { method:'POST', headers:proxyHeaders, body:'{}' }))).rejects.toThrow('Expected application/json')
  for (const body of [null, { message: 'hello', stubs: {} }, { message: 'hello', history: [] }, { message: [{ type: 'file', url: 'file:///etc/passwd' }] }]) await expect(ownerAuth(new Request('http://localhost:5180/eve/v1/session', { method: 'POST', headers, body: JSON.stringify(body) }))).rejects.toThrow()
})
