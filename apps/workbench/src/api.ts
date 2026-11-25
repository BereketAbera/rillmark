export async function api<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/eve/v1/workbench/${path}`, { method: body === undefined ? 'GET' : 'POST', headers: body === undefined ? undefined : { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal })
  const value = await response.json().catch(() => {
    throw new Error(response.ok ? 'The workspace returned an unreadable response. Try reconnecting.' : `Request failed (${response.status}).`)
  })
  if (!response.ok) throw new Error(value.error ?? value.message ?? `Request failed (${response.status}).`)
  return value as T
}
export type ServiceStatus = { authenticated: boolean; provider: string; configured: boolean; models: { id: string; label: string; provider: string; available: boolean; automatic: boolean }[]; defaultModel: string; sources: { count: number; embedded: number } }
export type SessionSummary = { id: string; title: string; updated_at: string }
export type Citation = { id: string; title: string; path: string; version: string; content: string; url: string }
export type SearchResult = { mode: string; sources: Citation[] }
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Try again.'
