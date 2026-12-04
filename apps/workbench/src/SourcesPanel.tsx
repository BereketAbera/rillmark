import { useEffect, useRef, useState } from 'react'
import { Button } from 'rillmark/button'
import { IllustratedState } from './Artwork'
import { api, errorMessage, type SearchResult } from './api'

const suggestions = ['Combobox keyboard', 'Field label', 'Theme tokens']

export function SourcesPanel({ hidden, count, openSource }: { hidden: boolean; count: number; openSource: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [result, setResult] = useState<SearchResult>()
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => () => request.current?.abort(), [])

  async function search(text: string) {
    const value = text.trim()
    if (value.length < 2) { input.current?.focus(); return }
    request.current?.abort()
    const controller = new AbortController(); request.current = controller
    setQuery(text); setSubmitted(value); setSearching(true); setError(''); setResult(undefined)
    try { const next = await api<SearchResult>('search', { query: value }, controller.signal); if (!controller.signal.aborted) setResult(next) }
    catch (error) { if (!controller.signal.aborted) setError(errorMessage(error)) }
    finally { if (!controller.signal.aborted) setSearching(false) }
  }

  const searchSuggestions = <>{suggestions.map(text => <Button key={text} variant="outline" onClick={() => void search(text)} disabled={searching}>{text}</Button>)}</>
  return <section className="sources-panel" hidden={hidden} aria-label="Reference shelf">
    <p className="eyebrow">THE REFERENCE SHELF</p><h2>Grounded in Rillmark.</h2>
    <p>Search versioned guidance, component contracts, and usage examples. Open a passage to see the source behind the answer.</p>
    {count === 0 ? <IllustratedState illustration="open-collection" title="Your reference shelf is empty." actions={<Button asChild variant="outline"><a href="https://rillmark.vercel.app/#/docs/getting-started" target="_blank" rel="noreferrer">Read Rillmark documentation</a></Button>}>Documentation has not been added to this workspace yet. Browse the public guides while your reference shelf is being prepared.</IllustratedState> : <>
      <form className="search-form" onSubmit={event => { event.preventDefault(); void search(query) }}>
        <label htmlFor="source-query">Search documentation</label>
        <input ref={input} id="source-query" value={query} minLength={2} maxLength={500} required onChange={event => setQuery(event.target.value)} placeholder="e.g. keyboard combobox" />
        <Button type="submit" disabled={searching}>{searching ? 'Searching…' : 'Search'}</Button>
      </form>
      {searching && <p role="status" className="source-summary">Finding passages for “{submitted}”…</p>}
      {error && <div role="alert" className="error-banner"><p>{error}</p><Button variant="outline" onClick={() => void search(submitted)}>Retry search</Button></div>}
      {!result && !searching && !error && <IllustratedState illustration="open-collection" title="A good answer starts with a source." actions={searchSuggestions}>Try a component name or a design question. Search works without a chat model.</IllustratedState>}
      {result && <>
        <p role="status" className="source-summary">{result.sources.length} passages · {result.mode === 'hybrid' ? 'Hybrid search' : 'Keyword search'}</p>
        {result.sources.length === 0 ? <IllustratedState illustration="find-thread" title="No matching passages." actions={searchSuggestions}>No matches for “{submitted}”. Try a component name or fewer words; a missing passage is not evidence for an answer.</IllustratedState> : <div className="source-results">{result.sources.map(item => <button key={item.id} onClick={() => openSource(item.id)}><strong>{item.title}</strong><span>v{item.version} · {item.path.replace('public/docs/', '')}</span><p>{item.content.replace(/[#`*]/g, '').slice(0,170)}…</p></button>)}</div>}
      </>}
    </>}
  </section>
}
