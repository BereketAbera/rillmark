import { afterEach, expect, it, vi } from 'vitest'
import { api } from '../src/api'

afterEach(() => vi.unstubAllGlobals())
it('rejects an HTML fallback instead of returning an object that crashes the UI', async () => {
  vi.stubGlobal('fetch',vi.fn(async () => new Response('<!doctype html><html></html>',{headers:{'content-type':'text/html'}})))
  await expect(api('sessions/fixture/runs')).rejects.toThrow('unreadable response')
})
it('preserves HTTP failures when an upstream error page is not JSON', async () => {
  vi.stubGlobal('fetch',vi.fn(async () => new Response('Unavailable',{status:503})))
  await expect(api('status')).rejects.toThrow('503')
})
it('returns model-call arrays without transforming their shape', async () => {
  vi.stubGlobal('fetch',vi.fn(async () => Response.json([])))
  await expect(api('sessions/fixture/runs')).resolves.toEqual([])
})
