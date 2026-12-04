import { NativeSelect } from 'rillmark/select'
import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Eye, Code2, SlidersHorizontal, Plus, Trash2 } from 'lucide-react'
import { Button } from 'rillmark/button'
import { IconButton } from 'rillmark/icon-button'
import { Field } from 'rillmark/field'
import { Input } from 'rillmark/input'
import { Textarea } from 'rillmark/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from 'rillmark/tabs'
import { draftSchema, exportReact, starterDraft, type DraftRevision, type ScreenDraft } from '../lib/draft'
import { api, errorMessage } from './api'

type History = { revision: number; summary: string; created_at: string }
export type DraftState = { current: DraftRevision | null; history: History[] }
export function DraftPanel({ sessionId, state, changed, prepareSession, busy }: { sessionId?: string; state: DraftState; changed: () => Promise<void>; prepareSession: () => Promise<string>; busy: boolean }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('preview')
  const [width, setWidth] = useState('desktop')
  const iframe = useRef<HTMLIFrameElement>(null)
  const current = state.current
  const draft = current?.draft
  useEffect(() => {
    const send = () => iframe.current?.contentWindow?.postMessage({ type: 'rillmark-preview', draft }, window.location.origin)
    function ready(event: MessageEvent) { if (event.origin === location.origin && event.source === iframe.current?.contentWindow && event.data?.type === 'rillmark-preview-ready') send() }
    send(); window.addEventListener('message', ready)
    return () => window.removeEventListener('message', ready)
  }, [draft, tab])
  async function save(next: ScreenDraft, summary: string, expectedRevision = current?.revision ?? 0) {
    setSaving(true); setError('')
    try {
      const id = sessionId ?? await prepareSession()
      await api(`drafts/${id}`, { draft: draftSchema.parse(next), expectedRevision, summary, operationId: crypto.randomUUID() })
      await changed()
    } catch (error) { setError(errorMessage(error)); await changed().catch(() => {}) }
    finally { setSaving(false) }
  }
  async function restore(revision: number) {
    setSaving(true); setError('')
    try { await api(`drafts/${sessionId}/restore`, { revision, expectedRevision: current?.revision, operationId: crypto.randomUUID() }); await changed() }
    catch (error) { setError(errorMessage(error)); await changed().catch(() => {}) }
    finally { setSaving(false) }
  }
  return <section className="draft-panel" aria-label="Screen workspace">
    <div className="panel-heading"><div><p className="eyebrow">THE CANVAS</p><h2>{draft?.title ?? 'An idea, made tangible.'}</h2></div>{current && <span className="revision">Revision {current.revision}</span>}</div>
    {error && <p role="alert" className="error-banner">{error}</p>}
    {!draft ? <div className="canvas-empty"><img className="canvas-illustration" src="/brand/illustration-canvas.svg" alt="" width="210" height="163" /><h3>Start with a useful screen.</h3><p>Ask the assistant to build with Rillmark, or choose a starting point and make it yours.</p><div className="starter-grid">{(['settings', 'form', 'dashboard'] as const).map((template) => <Button key={template} variant="outline" disabled={saving || busy} onClick={() => void save(starterDraft(template), `Created ${template} screen`)}>{template[0].toUpperCase() + template.slice(1)}</Button>)}</div><p className="fine-print">Your draft is versioned and saved to this conversation.</p></div> : <Tabs value={tab} onValueChange={setTab} className="canvas-tabs">
      <div className="canvas-toolbar"><TabsList aria-label="Screen view"><TabsTrigger value="preview"><Eye size={15} /> Preview</TabsTrigger><TabsTrigger value="edit"><SlidersHorizontal size={15} /> Edit</TabsTrigger><TabsTrigger value="code"><Code2 size={15} /> Code</TabsTrigger></TabsList><a className="download-link" href={`/eve/v1/workbench/drafts/${sessionId}/export`} download="GeneratedScreen.tsx"><Download size={15} /> Export</a></div>
      <TabsContent value="preview" className="preview-content"><div className="viewport-controls"><button aria-pressed={width === 'desktop'} onClick={() => setWidth('desktop')}>Desktop</button><button aria-pressed={width === 'mobile'} onClick={() => setWidth('mobile')}>Mobile</button><span>{draft.preset}</span></div><div className={`frame-wrap ${width}`}><iframe ref={iframe} src="/preview" title="Interactive screen preview" sandbox="allow-scripts allow-same-origin" /></div></TabsContent>
      <TabsContent value="edit" className="edit-content"><DraftEditor key={current.revision} draft={draft} disabled={busy || saving} save={(next) => save(next, 'Edited screen in Workbench', current.revision)} /></TabsContent>
      <TabsContent value="code" className="code-content"><p>Typed React, using your installed Rillmark package. Connect the exported form to your application.</p><pre tabIndex={0}><code>{exportReact(draft)}</code></pre></TabsContent>
      <details className="history"><summary>Revision history <span>{state.history.length}</span></summary><ol>{state.history.map((revision) => <li key={revision.revision}><div><strong>Revision {revision.revision}</strong><p>{revision.summary}</p></div>{revision.revision !== current.revision && <Button variant="ghost" disabled={saving || busy} onClick={() => void restore(revision.revision)}><RotateCcw size={14} /> Restore</Button>}</li>)}</ol></details>
    </Tabs>}
  </section>
}

function DraftEditor({ draft: initial, save, disabled }: { draft: ScreenDraft; save: (draft: ScreenDraft) => Promise<void>; disabled: boolean }) {
  const [draft, setDraft] = useState(initial)
  const [error, setError] = useState('')
  const fieldUpdate = (index: number, patch: Partial<ScreenDraft['fields'][number]>) => setDraft({ ...draft, fields: draft.fields.map((field, i) => i === index ? { ...field, ...patch } : field) })
  return <form className="draft-editor" onSubmit={(event) => { event.preventDefault(); const result = draftSchema.safeParse(draft); if (result.success) { setError(''); void save(result.data) } else setError(result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(' ')) }}>
    <fieldset disabled={disabled}><legend className="sr-only">Edit screen</legend>
      <Field label="Screen title"><Input value={draft.title} maxLength={120} required onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></Field>
      <Field label="Description"><Textarea value={draft.description} maxLength={500} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></Field>
      <label className="select-field">Visual preset<NativeSelect value={draft.preset} onChange={(event) => setDraft({ ...draft, preset: event.target.value as ScreenDraft['preset'] })}><option value="fieldnotes">Fieldnotes</option><option value="studio">Studio</option><option value="play">Play</option></NativeSelect></label>
      {draft.fields.map((field, index) => <fieldset className="field-editor" key={field.id}><legend>Field {index + 1}</legend><div className="field-heading"><Field label="Field label"><Input value={field.label} required maxLength={100} onChange={(event) => fieldUpdate(index, { label: event.target.value })} /></Field><IconButton label={`Remove ${field.label}`} type="button" variant="ghost" onClick={() => setDraft({ ...draft, fields: draft.fields.filter((_, i) => i !== index) })}><Trash2 size={16} /></IconButton></div><label className="select-field">Control<NativeSelect value={field.kind} onChange={(event) => fieldUpdate(index, { kind: event.target.value as typeof field.kind })}><option value="text">Text</option><option value="email">Email</option><option value="textarea">Long text</option><option value="switch">Switch</option></NativeSelect></label><Field label="Help text"><Input value={field.description} maxLength={300} onChange={(event) => fieldUpdate(index, { description: event.target.value })} /></Field><label className="check-label"><input type="checkbox" checked={field.required} onChange={(event) => fieldUpdate(index, { required: event.target.checked })} /> Required</label></fieldset>)}
      <Button type="button" variant="outline" disabled={draft.fields.length >= 12} onClick={() => setDraft({ ...draft, fields: [...draft.fields, { id: `field-${crypto.randomUUID().slice(0,8)}`, label: 'New field', kind: 'text', required: false, description: '' }] })}><Plus size={15} /> Add field</Button>
      {draft.metrics.map((metric, index) => <fieldset key={index} className="metric-editor"><legend>Metric {index + 1}</legend><Field label="Metric label"><Input value={metric.label} required maxLength={80} onChange={(event) => setDraft({ ...draft, metrics: draft.metrics.map((m,i) => i === index ? { ...m, label: event.target.value } : m) })} /></Field><Field label="Metric value"><Input value={metric.value} maxLength={40} onChange={(event) => setDraft({ ...draft, metrics: draft.metrics.map((m,i) => i === index ? { ...m, value: event.target.value } : m) })} /></Field></fieldset>)}
      <Button type="submit">Save revision</Button>
    </fieldset>{error && <p role="alert" className="error-banner">{error}</p>}
  </form>
}
