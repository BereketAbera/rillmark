import { useCallback, useEffect, useState } from 'react'
import { Plus, LogOut, MessageSquare, ArrowUpRight, Layers3 } from 'lucide-react'
import { Button } from 'rillmark/button'
import { Field } from 'rillmark/field'
import { Input } from 'rillmark/input'
import { lazy, Suspense } from 'react'
import { api, errorMessage, type ServiceStatus, type SessionSummary } from './api'
const Chat = lazy(() => import('./Chat').then((module) => ({ default: module.Chat })))

export function App() {
  const [status, setStatus] = useState<ServiceStatus>()
  const [error, setError] = useState('')
  const refreshStatus = useCallback(() => { api<ServiceStatus>('status').then(setStatus).catch((error) => setError(errorMessage(error))) }, [])
  useEffect(refreshStatus, [refreshStatus])
  if (!status) return <main className="login-page"><h1>Rillmark Workbench</h1><p role={error ? 'alert' : 'status'}>{error || 'Connecting to your workspace…'}</p>{error && <Button onClick={() => { setError(''); refreshStatus() }}>Try again</Button>}</main>
  return status.authenticated ? <Workspace status={status} logout={async () => { await api('logout', {}); setStatus(undefined); refreshStatus() }} /> : <Login signedIn={refreshStatus} />
}
function Login({ signedIn }: { signedIn: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  return <main className="login-page"><div className="login-card"><img className="brand-mark" src="/brand/app-icon.svg" alt="" width="40" height="40" /><p className="eyebrow">YOUR PRIVATE STUDIO</p><h1>Good interfaces<br />start here.</h1><p>Rillmark Workbench brings your design system, an assistant, and a working canvas together.</p><form onSubmit={async (event) => { event.preventDefault(); setPending(true); setError(''); try { await api('login', { password }); setPassword(''); signedIn() } catch (error) { setError(errorMessage(error)) } finally { setPending(false) } }}><Field label="Workspace password" error={error || undefined}><Input type="password" autoComplete="current-password" value={password} required maxLength={256} onChange={(event) => setPassword(event.target.value)} /></Field><Button type="submit" loading={pending}>Open workbench <ArrowUpRight size={16} /></Button></form><p className="fine-print">An owner workspace. Model credentials stay on the server.</p></div></main>
}
function Workspace({ status, logout }: { status: ServiceStatus; logout: () => Promise<void> }) {
  const [sessions, setSessions] = useState<SessionSummary[]>([])
  const [selected, setSelected] = useState<string>()
  const [active, setActive] = useState<string>()
  const [generation, setGeneration] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const refreshSessions = useCallback(() => { api<SessionSummary[]>('sessions').then(setSessions).catch((error) => setError(errorMessage(error))) }, [])
  useEffect(refreshSessions, [refreshSessions])
  return <div className="app-shell"><a href="#main" className="skip-link">Skip to workbench</a><aside className="sidebar"><a href="/" className="brand"><img className="brand-mark" src="/brand/app-icon.svg" alt="" width="40" height="40" /><span>rillmark<small>WORKBENCH</small></span></a><Button className="new-conversation" variant="outline" disabled={busy} onClick={() => { setSelected(undefined); setActive(undefined); setGeneration((n) => n + 1) }}><Plus size={16} /> New conversation</Button><div className="sidebar-section"><p className="eyebrow">YOUR CONVERSATIONS</p><nav aria-label="Conversation history">{sessions.length === 0 && <p className="history-empty">Your work will find a home here.</p>}{sessions.map((session) => <button key={session.id} className={active === session.id ? 'selected' : ''} aria-current={active === session.id ? 'page' : undefined} disabled={busy} onClick={() => { setSelected(session.id); setActive(session.id); setGeneration((n) => n + 1) }}><MessageSquare size={15} /><span>{session.title}</span></button>)}</nav></div><div className="sidebar-footer"><a href="https://rillmark.vercel.app" target="_blank" rel="noreferrer"><Layers3 size={16} /> Explore the system <ArrowUpRight size={14} /></a><button onClick={() => void logout().catch((error) => setError(errorMessage(error)))}><LogOut size={16} /> Sign out</button><p>Made to feel considered.</p></div></aside><main id="main" className="main-shell"><header className="workspace-header"><div><span className="eyebrow">DESIGN × INTELLIGENCE</span><h1>Workbench <span> / </span><small>A space to make things.</small></h1></div><span className="connection-status"><i /> {status.provider === 'fixture' ? 'Test fixture' : status.configured ? 'Model configured' : 'Explore mode'}</span></header>{error && <p role="alert" className="error-banner">{error}</p>}<Suspense fallback={<p role="status" className="loading-workspace">Opening your workbench…</p>}><Chat key={`${selected ?? 'new'}-${generation}`} initialSession={selected} status={status} refreshSessions={refreshSessions} onActive={setActive} onBusy={setBusy} /></Suspense></main></div>
}
