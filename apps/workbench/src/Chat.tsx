import { NativeSelect } from 'rillmark/select'
import { useEffect, useRef, useState } from 'react'
import { useEveAgent, type EveToolPart } from 'eve/react'
import { activeTurn } from 'eve/events'
import { ArrowDown, ArrowUpRight, BookOpen, Sparkles } from 'lucide-react'
import { Conversation, Message } from 'rillmark/conversation'
import { ChatComposer } from 'rillmark/chat-composer'
import { ToolCall, type ToolCallState } from 'rillmark/tool-call'
import { SourceCitation } from 'rillmark/source-citation'
import { Button } from 'rillmark/button'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from 'rillmark/dialog'
import { DraftPanel, type DraftState } from './DraftPanel'
import { Markdown } from './Markdown'
import { RunDetails } from './RunDetails'
import type { ModelCall } from '../lib/model-calls'
import { api, errorMessage, type Citation, type SearchResult, type ServiceStatus } from './api'

const emptyDraft: DraftState = { current: null, history: [] }
export function Chat({ initialSession, status: service, refreshSessions, onActive, onBusy }: { initialSession?: string; status: ServiceStatus; refreshSessions: () => void; onActive: (id: string) => void; onBusy: (busy: boolean) => void }) {
  const [message, setMessage] = useState('')
  const [modelId, setModelId] = useState(service.defaultModel)
  const [loadingModel, setLoadingModel] = useState(Boolean(initialSession))
  const [switchingModel, setSwitchingModel] = useState(false)
  const [runs, setRuns] = useState<ModelCall[]>([])
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<DraftState>(emptyDraft)
  const [source, setSource] = useState<Citation>()
  const [sourceOpen, setSourceOpen] = useState(false)
  const [sourceError, setSourceError] = useState('')
  const [search, setSearch] = useState('')
  const [searchResult, setSearchResult] = useState<SearchResult>()
  const [searching, setSearching] = useState(false)
  const [leftTab, setLeftTab] = useState('chat')
  const [nearEnd, setNearEnd] = useState(true)
  const transcript = useRef<HTMLDivElement>(null)
  const sessionRef = useRef(initialSession)
  const nearEndRef = useRef(true)
  const sourceRequest = useRef<AbortController | null>(null)
  const draftRequest = useRef<AbortController | null>(null)
  async function refreshDraft() {
    const id = sessionRef.current
    if (!id) return
    draftRequest.current?.abort()
    const controller = new AbortController(); draftRequest.current = controller
    try {
      await Promise.all([
        api<DraftState>(`drafts/${id}`, undefined, controller.signal).then(setDraft),
        api<ModelCall[]>(`sessions/${id}/runs`,undefined,controller.signal).then(setRuns),
      ])
      refreshSessions()
    }
    catch (error) { if (!controller.signal.aborted) setError(errorMessage(error)) }
  }
  const agent = useEveAgent({ initialSession: initialSession ? { sessionId: initialSession, streamIndex: 0 } : undefined, resume: Boolean(initialSession), onSessionChange: (session) => {
    if (session) { sessionRef.current = session.sessionId; onActive(session.sessionId) }
  }, onFinish: () => { void refreshDraft() }, onEvent: (event) => { if (event.type === 'call.settled' || event.type === 'model.settled') void refreshDraft() } })
  const busy = agent.status !== 'idle'
  const turnActive = Boolean(activeTurn(agent.view))
  useEffect(() => { onBusy(busy || turnActive) }, [busy, turnActive, onBusy])
  useEffect(() => {
    // Transcript replay refreshes the draft; it must not cancel the saved-model lookup.
    const modelRequest = new AbortController()
    if (initialSession) {
      const controller = new AbortController(); draftRequest.current = controller
      api<DraftState>(`drafts/${initialSession}`, undefined, controller.signal).then(setDraft).catch((error) => { if (!controller.signal.aborted) setError(errorMessage(error)) })
      api<{ modelId: string }>(`sessions/${initialSession}/model`, undefined, modelRequest.signal)
        .then((value) => setModelId(value.modelId))
        .catch((error) => { if (!modelRequest.signal.aborted) setError(errorMessage(error)) })
        .finally(() => { if (!modelRequest.signal.aborted) setLoadingModel(false) })
      api<ModelCall[]>(`sessions/${initialSession}/runs`,undefined,controller.signal).then(setRuns).catch((error) => { if (!controller.signal.aborted) setError(errorMessage(error)) })
    }
    return () => { modelRequest.abort(); draftRequest.current?.abort(); sourceRequest.current?.abort() }
  }, [initialSession])
  useEffect(() => { if (nearEndRef.current && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight }, [agent.messages])
  async function send(text: string) {
    setError(''); setLeftTab('chat')
    try {
      const first = agent.messages.length === 0
      const receipt = await agent.send(text)
      setMessage('')
      if (first) await api(`sessions/${receipt.sessionId}`, { title: text.slice(0,100) })
      refreshSessions()
    } catch (error) { setError(errorMessage(error)); setMessage(text) }
  }
  async function prepareSession() { await agent.prewarm(); if (!sessionRef.current) throw new Error('The conversation is not ready. Try again.'); return sessionRef.current }
  async function switchModel(id: string) {
    setSwitchingModel(true); setError('')
    try { const sessionId = await prepareSession(); await api(`sessions/${sessionId}/model`, { modelId: id }); setModelId(id); refreshSessions() }
    catch (error) { setError(errorMessage(error)) } finally { setSwitchingModel(false) }
  }
  async function openSource(id: string) {
    sourceRequest.current?.abort(); const controller = new AbortController(); sourceRequest.current = controller
    setSource(undefined); setSourceError(''); setSourceOpen(true)
    try { setSource(await api<Citation>(`sources/${id}`, undefined, controller.signal)) } catch (error) { if (!controller.signal.aborted) setSourceError(errorMessage(error)) }
  }
  async function findSources(event: React.FormEvent) {
    event.preventDefault(); setSearching(true); setError('')
    try { setSearchResult(await api<SearchResult>('search', { query: search })) } catch (error) { setError(errorMessage(error)) } finally { setSearching(false) }
  }
  return <div className="work-area">
    <section className="chat-panel" aria-label="Assistant and documentation">
      <div className="panel-switch"><button aria-pressed={leftTab === 'chat'} onClick={() => setLeftTab('chat')}><Sparkles size={15} /> Assistant</button><button aria-pressed={leftTab === 'sources'} onClick={() => setLeftTab('sources')}><BookOpen size={15} /> Sources <span>{service.sources.count}</span></button></div>
      {leftTab === 'chat' ? <>
        <div className="transcript" ref={transcript} onScroll={(event) => { const el = event.currentTarget; const close = el.scrollHeight - el.scrollTop - el.clientHeight < 90; nearEndRef.current = close; setNearEnd(close) }}>
          {agent.messages.length === 0 && <div className="welcome"><img className="welcome-logo" src="/brand/mark.svg" alt="" width="55" height="55" /><p className="eyebrow">RILLMARK, WITH YOU</p><h2>From a thought<br />to a thoughtful interface.</h2><p>Explore the system, build a screen, and understand the decisions along the way.</p><div className="suggestions">{['Build a workspace settings screen with email and notification preferences.', 'When should I use a Select instead of a Combobox?', 'Create a project dashboard with three summary metrics.'].map((text) => <button key={text} disabled={!service.configured || busy || loadingModel} onClick={() => void send(text)}>{text}<ArrowUpRight size={16} /></button>)}</div></div>}
          <Conversation>{agent.messages.map((item) => <Message key={item.id} author={item.role === 'user' ? 'You' : 'Rillmark'} tone={item.role} className="chat-message">
            {item.parts.map((part, index) => part.type === 'text' ? <Markdown key={part.id ?? index} openSource={(id) => void openSource(id)}>{part.text}</Markdown> : part.type === 'tool' ? <ToolActivity key={part.callId} part={part} openSource={(id) => void openSource(id)} /> : part.type === 'interaction' && part.status === 'open' ? <p key={index} className="attention">This conversation needs attention or has reached its usage budget. Stop this turn and start a new conversation to continue.</p> : null)}
            {item.metadata?.status === 'failed' && <p className="error-text">Message was not accepted. Your text is kept in the composer.</p>}
          </Message>)}</Conversation>
        </div>
        {!nearEnd && <Button className="jump-button" variant="outline" onClick={() => { nearEndRef.current = true; transcript.current?.scrollTo({ top: transcript.current.scrollHeight }); setNearEnd(true) }}><ArrowDown size={14} /> Latest message</Button>}
        <div className="composer-area"><div role="status" aria-live="polite" className="turn-status">{agent.status === 'resuming' || loadingModel ? 'Restoring conversation…' : busy ? 'Working on your request…' : turnActive ? 'Waiting for your input.' : 'Ready when you are.'}</div>
          {!service.configured && <p className="setup-notice">Chat needs a server-side model API key. You can still explore the sources and create screens manually.</p>}
          <RunDetails calls={runs} fixture={service.provider === 'fixture'} />
          <label className="model-picker">Model<NativeSelect value={modelId} disabled={busy || turnActive || switchingModel || loadingModel} onChange={(event) => void switchModel(event.target.value)}>{!service.models.some((model) => model.id === modelId) && <option value={modelId} disabled>Unavailable model · choose another</option>}{service.models.map((model) => <option key={model.id} value={model.id} disabled={!model.available}>{model.label}{model.available ? '' : ' · Not configured'}</option>)}</NativeSelect></label>
          <p className="model-hint">{service.models.find((model) => model.id === modelId)?.automatic ? 'Auto selects from approved models for each call. Cost preference is not a spending cap.' : 'Your selected model stays fixed for this turn.'}</p>
          <ChatComposer value={message} onValueChange={setMessage} onSend={(text) => void send(text)} disabled={!service.configured || agent.status === 'resuming' || switchingModel || loadingModel} busy={busy || turnActive} onStop={() => void agent.cancel().catch((error) => setError(errorMessage(error)))} placeholder="Describe a screen, or ask about Rillmark…" sendLabel="Send" />
          {(error || agent.error) && <div role="alert" className="error-banner"><p>{error || errorMessage(agent.error)}</p><Button variant="ghost" onClick={() => { setError(''); void agent.resume().catch((error) => setError(errorMessage(error))) }}>Reconnect</Button></div>}
          <p className="composer-note">Review generated screens. Sources and tool results stay visible.</p>
        </div>
      </> : <div className="sources-panel"><img className="source-illustration" src="/brand/illustration-sources.svg" alt="" width="180" height="140" /><p className="eyebrow">THE REFERENCE SHELF</p><h2>Grounded in Rillmark.</h2><p>Search versioned guidance, component contracts, and usage examples.</p><form className="search-form" onSubmit={(event) => void findSources(event)}><label htmlFor="source-query">Search documentation</label><input id="source-query" value={search} minLength={2} maxLength={500} required onChange={(event) => setSearch(event.target.value)} placeholder="e.g. keyboard combobox" /><Button type="submit" disabled={searching}>{searching ? 'Searching…' : 'Search'}</Button></form>{error && <p role="alert" className="error-banner">{error}</p>}{searchResult && <><p role="status" className="source-summary">{searchResult.sources.length} passages · {searchResult.mode === 'hybrid' ? 'Hybrid search' : 'Keyword search'}</p>{searchResult.sources.length === 0 && <p>No matching passages. Try a component name or a shorter query.</p>}<div className="source-results">{searchResult.sources.map((item) => <button key={item.id} onClick={() => void openSource(item.id)}><strong>{item.title}</strong><span>v{item.version} · {item.path.replace('public/docs/', '')}</span><p>{item.content.replace(/[#`*]/g, '').slice(0,170)}…</p></button>)}</div></>}</div>}
    </section>
    <DraftPanel sessionId={agent.session?.sessionId ?? initialSession} state={draft} changed={refreshDraft} prepareSession={prepareSession} busy={busy || turnActive} />
    <Dialog open={sourceOpen} onOpenChange={(open) => { setSourceOpen(open); if (!open) sourceRequest.current?.abort() }}><DialogContent className="source-dialog"><DialogTitle>{source?.title ?? 'Source passage'}</DialogTitle><DialogDescription>{source ? `${source.path} · Rillmark ${source.version}` : 'Documentation used to support this response.'}</DialogDescription>{sourceError ? <p role="alert">{sourceError}</p> : source ? <Markdown openSource={(id) => void openSource(id)}>{source.content}</Markdown> : <p role="status">Loading source…</p>}</DialogContent></Dialog>
  </div>
}

function ToolActivity({ part, openSource }: { part: EveToolPart; openSource: (id: string) => void }) {
  const state: ToolCallState = part.state === 'completed' ? 'completed' : part.state === 'failed' || part.state === 'rejected' ? 'failed' : part.state === 'cancelled' ? 'cancelled' : part.state === 'blocked' || part.state === 'approval' ? 'blocked' : part.state === 'running' ? 'running' : 'pending'
  const result = part.name === 'search_guidance' && part.output && typeof part.output === 'object' && 'sources' in part.output ? part.output as SearchResult : undefined
  return <ToolCall title={part.label || part.name.replaceAll('_', ' ')} state={state} className="tool-activity"><p className="tool-name">{part.name}</p>{result ? <div className="citation-list"><p>{result.mode === 'hybrid' ? 'Hybrid retrieval' : 'Keyword retrieval'}</p>{result.sources.map((source) => <SourceCitation key={source.id} href={source.url} source={source.title} version={source.version} onClick={(event) => { event.preventDefault(); openSource(source.id) }} />)}</div> : <pre tabIndex={0}>{JSON.stringify(part.error ? { error: part.error.message } : part.output ?? part.input ?? { status: part.state }, null, 2)}</pre>}</ToolCall>
}
