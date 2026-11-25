import { z } from 'zod'

export const presetSchema = z.enum(['fieldnotes', 'studio', 'play'])
export const fieldSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/),
  label: z.string().trim().min(1).max(100),
  kind: z.enum(['text', 'email', 'textarea', 'switch']),
  description: z.string().max(300).default(''),
  required: z.boolean().default(false),
}).strict()
export const draftSchema = z.object({
  template: z.enum(['settings', 'form', 'dashboard']),
  title: z.string().trim().min(1).max(120),
  description: z.string().max(500),
  preset: presetSchema,
  fields: z.array(fieldSchema).max(12),
  metrics: z.array(z.object({ label: z.string().min(1).max(80), value: z.string().max(40) }).strict()).max(6),
}).strict().superRefine((draft, ctx) => {
  if (new Set(draft.fields.map((field) => field.id)).size !== draft.fields.length) ctx.addIssue({ code: 'custom', path: ['fields'], message: 'Field IDs must be unique.' })
})
export type ScreenDraft = z.infer<typeof draftSchema>
export type DraftRevision = { revision: number; draft: ScreenDraft; createdAt: string; summary: string }
export const mutationSchema = z.object({ expectedRevision: z.number().int().min(0), draft: draftSchema, summary: z.string().min(1).max(200) }).strict()
export const sessionIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,160}$/)

export function starterDraft(template: ScreenDraft['template']): ScreenDraft {
  return {
    template, preset: 'fieldnotes',
    title: template === 'dashboard' ? 'Project overview' : template === 'form' ? 'Project brief' : 'Workspace settings',
    description: template === 'dashboard' ? 'A clear view of the work ahead.' : 'Make this workspace your own.',
    fields: template === 'dashboard' ? [] : [
      { id: 'name', label: 'Workspace name', kind: 'text', required: true, description: 'Visible to your team.' },
      { id: 'notifications', label: 'Weekly updates', kind: 'switch', required: false, description: 'A thoughtful summary, once a week.' },
    ],
    metrics: template === 'dashboard' ? [{ label: 'Active projects', value: '12' }, { label: 'Completed', value: '28' }, { label: 'In review', value: '4' }] : [],
  }
}

/** The exporter writes only known code; all model-authored strings are JS string literals. */
export function exportReact(input: ScreenDraft): string {
  const draft = draftSchema.parse(input)
  const literal = (value: string) => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e')
  const text = (value: string) => `{${literal(value)}}`
  const fields = draft.fields.map((field) => {
    const control = field.kind === 'switch' ? `<Switch name=${text(field.id)} />` : field.kind === 'textarea' ? `<Textarea name=${text(field.id)} />` : `<Input name=${text(field.id)} type="${field.kind}" />`
    return `        <Field label=${text(field.label)} description=${text(field.description)} required={${field.required}}>${control}</Field>`
  }).join('\n')
  const imports = ['Field', ...new Set(draft.fields.map((f) => f.kind === 'switch' ? 'Switch' : f.kind === 'textarea' ? 'Textarea' : 'Input'))]
  return `"use client"\n\nimport 'rillmark/styles.css'\nimport { Button } from 'rillmark/button'\nimport { Card, CardHeader, CardTitle, CardDescription, CardContent } from 'rillmark/card'\n${imports.map((name) => `import { ${name} } from 'rillmark/${name.toLowerCase()}'`).join('\n')}\n\n// Set data-rillmark-preset="${draft.preset}" on your document's html element.\n// Wire onSubmit to your application's persistence.\nexport default function GeneratedScreen({ onSubmit }: { onSubmit?: (data: FormData) => void }) {\n  return (\n    <Card style={{ maxWidth: 760, margin: '2rem auto' }}>\n      <CardHeader><CardTitle as="h2">${text(draft.title)}</CardTitle><CardDescription>${text(draft.description)}</CardDescription></CardHeader>\n      <CardContent>\n        ${draft.metrics.length ? `<dl style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>${draft.metrics.map((m) => `<div><dt>${text(m.label)}</dt><dd>${text(m.value)}</dd></div>`).join('')}</dl>` : ''}\n        <form style={{ display: 'grid', gap: '1.5rem' }} onSubmit={(event) => { event.preventDefault(); onSubmit?.(new FormData(event.currentTarget)) }}>\n${fields}\n          ${draft.fields.length ? '<Button type="submit">Save changes</Button>' : ''}\n        </form>\n      </CardContent>\n    </Card>\n  )\n}\n`
}
