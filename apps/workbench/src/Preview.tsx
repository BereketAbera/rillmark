import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from 'rillmark/card'
import { Button } from 'rillmark/button'
import { Field } from 'rillmark/field'
import { Input } from 'rillmark/input'
import { Textarea } from 'rillmark/textarea'
import { Switch } from 'rillmark/switch'
import { draftSchema, type ScreenDraft } from '../lib/draft'

export function Preview() {
  const [draft, setDraft] = useState<ScreenDraft>()
  const [notice, setNotice] = useState('')
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'rillmark-preview') return
      const parsed = draftSchema.safeParse(event.data.draft)
      if (parsed.success) { setDraft(parsed.data); document.documentElement.dataset.rillmarkPreset = parsed.data.preset; setNotice('') }
    }
    window.addEventListener('message', receive)
    window.parent.postMessage({ type: 'rillmark-preview-ready' }, window.location.origin)
    return () => window.removeEventListener('message', receive)
  }, [])
  return <main className="preview-page">{draft ? <>
    <p className="preview-eyebrow">YOUR WORKSPACE / {draft.template.toUpperCase()}</p>
    <Card><CardHeader><CardTitle as="h2">{draft.title}</CardTitle><CardDescription>{draft.description}</CardDescription></CardHeader><CardContent>
      {draft.metrics.length > 0 && <dl className="metrics">{draft.metrics.map((metric, index) => <div key={index}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}</dl>}
      <form className="preview-form" onSubmit={(event) => { event.preventDefault(); setNotice('Preview submitted. Connect the exported component to your application to save form data.') }}>
        {draft.fields.map((field) => <Field key={`${field.id}-${field.kind}`} label={field.label} description={field.description || undefined} required={field.required}>
          {field.kind === 'switch' ? <Switch name={field.id} /> : field.kind === 'textarea' ? <Textarea name={field.id} /> : <Input name={field.id} type={field.kind} />}
        </Field>)}
        {draft.fields.length > 0 && <Button type="submit">Save changes</Button>}
        <p role="status" className="preview-notice">{notice}</p>
      </form>
    </CardContent></Card><p className="preview-caption">Interactive preview · Rillmark components</p>
  </> : <p className="preview-caption">Preparing preview…</p>}</main>
}
