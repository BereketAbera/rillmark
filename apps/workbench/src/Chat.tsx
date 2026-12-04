import { NativeSelect } from 'rillmark/select'
import { useEffect, useRef, useState } from 'react'
import { useEveAgent, type EveToolPart } from 'eve/react'
import { activeTurn } from 'eve/events'
import { ArrowDown, ArrowUpRight, BookOpen, Sparkles, Wrench } from 'lucide-react'
import { Conversation, Message } from 'rillmark/conversation'
import { ChatComposer } from 'rillmark/chat-composer'
import { ToolCall, type ToolCallState } from 'rillmark/tool-call'
import { SourceCitation } from 'rillmark/source-citation'
import { Button } from 'rillmark/button'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from 'rillmark/dialog'
import { DraftPanel, type DraftState } from './DraftPanel'
import { Markdown } from './Markdown'
import { RunDetails } from './RunDetails'
import { Artwork, IllustratedState } from './Artwork'
import { SourcesPanel } from './SourcesPanel'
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
  const [leftTab, setLeftTab] = useState('chat')
  const [nearEnd, setNearEnd] = useState(true)
  const transcript = useRef<HTMLDivElement>(null)
  const composer = useRef<HTMLFormElement>(null)
  const [composerFocus, setComposerFocus] = useState(0)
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
  const toolCalls = agent.messages.flatMap(item => item.parts.filter((part): part is EveToolPart => part.type === 'tool'))
  useEffect(() => { if (composerFocus) composer.current?.querySelector('textarea')?.focus() }, [composerFocus])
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
  useEffect(() => { if (leftTab === 'chat' && agent.messages.length > 0 && nearEndRef.current && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight }, [agent.messages, leftTab])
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
  function preparePrompt(text: string) {
    setMessage(text); setLeftTab('chat'); setComposerFocus(value => value + 1)
  }
  return <div className="work-area">
    <section className="chat-panel" aria-label="Assistant and documentation">
      <div className="panel-switch"><button aria-pressed={leftTab === 'chat'} onClick={() => setLeftTab('chat')}><Sparkles size={15} /> Assistant</button><button aria-pressed={leftTab === 'sources'} onClick={() => setLeftTab('sources')}><BookOpen size={15} /> Sources <span>{service.sources.count}</span></button><button aria-pressed={leftTab === 'tools'} onClick={() => setLeftTab('tools')}><Wrench size={15} /> Tools <span>{toolCalls.length}</span></button></div>
      {leftTab === 'chat' ? <>
        <div className="transcript" ref={transcript} onScroll={(event) => { const el = event.currentTarget; const close = el.scrollHeight - el.scrollTop - el.clientHeight < 90; nearEndRef.current = close; setNearEnd(close) }}>
          {agent.messages.length === 0 && (busy || loadingModel ? <p role="status" className="empty-pending">{loadingModel || agent.status === 'resuming' ? 'Restoring conversation…' : 'Preparing your conversation…'}</p> : <div className="welcome">
            <Artwork name="river-studio" className="welcome-art"/><p className="eyebrow">RILLMARK, WITH YOU</p><h2>From a thought<br />to a thoughtful interface.</h2>
            <p>{service.configured ? 'Start with a question or a screen. Choose a prompt, make it yours, then send when you are ready.' : 'Explore the documentation and create a screen from the canvas starters. Chat will be available when a model is connected.'}</p>
            {service.configured && <div className="suggestions">{['Build a workspace settings screen with email and notification preferences.', 'When should I use a Select instead of a Combobox?', 'Create a project dashboard with three summary metrics.'].map(text => <button key={text} disabled={turnActive || switchingModel} onClick={() => preparePrompt(text)}>{text}<ArrowUpRight size={16} aria-hidden="true"/></button>)}</div>}
            <Button variant="ghost" className="welcome-sources" onClick={() => setLeftTab('sources')}>Explore the sources <BookOpen size={15} aria-hidden="true"/></Button>
          </div>)}
          <Conversation>{agent.messages.map((item) => <Message key={item.id} author={item.role === 'user' ? 'You' : 'Rillmark'} tone={item.role} className="chat-message">
            {item.parts.map((part, index) => part.type === 'text' ? <Markdown key={part.id ?? index} openSource={(id) => void openSource(id)}>{part.text}</Markdown> : part.type === 'tool' ? <ToolActivity key={part.callId} part={part} openSource={(id) => void openSource(id)} browseSources={() => setLeftTab('sources')} /> : part.type === 'interaction' && part.status === 'open' ? <p key={index} className="attention">This conversation needs attention or has reached its usage budget. Stop this turn and start a new conversation to continue.</p> : null)}
            {item.metadata?.status === 'failed' && <p className="error-text">Message was not accepted. Your text is kept in the composer.</p>}
          </Message>)}</Conversation>
        </div>
        {!nearEnd && <Button className="jump-button" variant="outline" onClick={() => { nearEndRef.current = true; transcript.current?.scrollTo({ top: transcript.current.scrollHeight }); setNearEnd(true) }}><ArrowDown size={14} /> Latest message</Button>}
        <div className="composer-area"><div role="status" aria-live="polite" className="turn-status">{agent.status === 'resuming' || loadingModel ? 'Restoring conversation…' : busy ? 'Working on your request…' : turnActive ? 'Waiting for your input.' : 'Ready when you are.'}</div>
          {!service.configured && <p className="setup-notice">Chat needs a server-side model API key. You can still explore the sources and create screens manually.</p>}
          <RunDetails calls={runs} fixture={service.provider === 'fixture'} />
          <label className="model-picker">Model<NativeSelect value={modelId} disabled={busy || turnActive || switchingModel || loadingModel} onChange={(event) => void switchModel(event.target.value)}>{!service.models.some((model) => model.id === modelId) && <option value={modelId} disabled>Unavailable model · choose another</option>}{service.models.map((model) => <option key={model.id} value={model.id} disabled={!model.available}>{model.label}{model.available ? '' : ' · Not configured'}</option>)}</NativeSelect></label>
          <p className="model-hint">{service.models.find((model) => model.id === modelId)?.automatic ? 'Auto selects from approved models for each call. Cost preference is not a spending cap.' : 'Your selected model stays fixed for this turn.'}</p>
          <ChatComposer ref={composer} value={message} onValueChange={setMessage} onSend={(text) => void send(text)} disabled={!service.configured || agent.status === 'resuming' || switchingModel || loadingModel} busy={busy || turnActive} onStop={() => void agent.cancel().catch((error) => setError(errorMessage(error)))} placeholder="Describe a screen, or ask about Rillmark…" sendLabel="Send" />
          {(error || agent.error) && <div role="alert" className="error-banner"><p>{error || errorMessage(agent.error)}</p><Button variant="ghost" onClick={() => { setError(''); void agent.resume().catch((error) => setError(errorMessage(error))) }}>Reconnect</Button></div>}
          <p className="composer-note">Review generated screens. Sources and tool results stay visible.</p>
        </div>
      </> : leftTab === 'tools' ? <section className="tools-panel" aria-label="Tool activity">
        <p className="eyebrow">THE WORK BEHIND THE ANSWER</p><h2>Tools, in the open.</h2><p>Inspect the inputs, results and status of each tool used in this conversation.</p>
        {toolCalls.length ? <div className="tool-results">{toolCalls.map(part => <ToolActivity key={part.callId} part={part} openSource={id => void openSource(id)} browseSources={() => setLeftTab('sources')}/>)}</div> : busy || turnActive || loadingModel ? <p role="status" className="empty-pending">Waiting for tool activity. Calls will appear here if the assistant needs them.</p> : <IllustratedState illustration="quiet-inbox" title="No tool calls yet." actions={<>
          {service.configured && <Button variant="outline" disabled={switchingModel} onClick={() => preparePrompt('Build a workspace settings screen with email and notification preferences.')}>Prepare a screen request</Button>}
          <Button variant="ghost" onClick={() => setLeftTab('sources')}>Explore the sources</Button>
        </>}>{service.configured ? 'Ask for a screen or component guidance. The assistant can look up references and create a versioned draft; some answers need no tools.' : 'Tool calls become available when a chat model is connected. You can still search the sources and build a screen with the canvas starters.'}</IllustratedState>}
      </section> : null}
      <SourcesPanel hidden={leftTab !== 'sources'} count={service.sources.count} openSource={id => void openSource(id)}/>

    </section>
    <DraftPanel sessionId={agent.session?.sessionId ?? initialSession} state={draft} changed={refreshDraft} prepareSession={prepareSession} busy={busy || turnActive} />
    <Dialog open={sourceOpen} onOpenChange={(open) => { setSourceOpen(open); if (!open) sourceRequest.current?.abort() }}><DialogContent className="source-dialog"><DialogTitle>{source?.title ?? 'Source passage'}</DialogTitle><DialogDescription>{source ? `${source.path} · Rillmark ${source.version}` : 'Documentation used to support this response.'}</DialogDescription>{sourceError ? <p role="alert">{sourceError}</p> : source ? <Markdown openSource={(id) => void openSource(id)}>{source.content}</Markdown> : <p role="status">Loading source…</p>}</DialogContent></Dialog>
  </div>
}

function ToolActivity({ part, openSource, browseSources }: { part: EveToolPart; openSource: (id: string) => void; browseSources: () => void }) {
  const state: ToolCallState = part.state === 'completed' ? 'completed' : part.state === 'failed' || part.state === 'rejected' ? 'failed' : part.state === 'cancelled' ? 'cancelled' : part.state === 'blocked' || part.state === 'approval' ? 'blocked' : part.state === 'running' ? 'running' : 'pending'
  const result = part.name === 'search_guidance' && part.output && typeof part.output === 'object' && 'sources' in part.output ? part.output as SearchResult : undefined
  return <ToolCall title={part.label || part.name.replaceAll('_', ' ')} state={state} className="tool-activity"><p className="tool-name">{part.name}</p>{part.input !== undefined && <details className="tool-input"><summary>Input</summary><pre tabIndex={0}>{JSON.stringify(part.input, null, 2)}</pre></details>}{result ? <div className="citation-list"><p>{result.mode === 'hybrid' ? 'Hybrid retrieval' : 'Keyword retrieval'}</p>{result.sources.length === 0 && <IllustratedState compact illustration="find-thread" title="No supporting passages." actions={<Button variant="outline" onClick={browseSources}>Search the sources</Button>}>This lookup found no matching references. Try a shorter query in Sources.</IllustratedState>}{result.sources.map((source) => <SourceCitation key={source.id} href={source.url} source={source.title} version={source.version} onClick={(event) => { event.preventDefault(); openSource(source.id) }} />)}</div> : <pre tabIndex={0}>{JSON.stringify(part.error ? { error: part.error.message } : part.output ?? part.input ?? { status: part.state }, null, 2)}</pre>}</ToolCall>
}
