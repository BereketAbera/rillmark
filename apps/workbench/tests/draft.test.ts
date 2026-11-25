import { describe, it, expect } from 'vitest'
import { draftSchema, starterDraft, exportReact } from '../lib/draft'

describe('bounded screen contracts', () => {
  it('rejects duplicate IDs, arbitrary elements and executable props', () => {
    const draft = starterDraft('settings')
    expect(draftSchema.safeParse({ ...draft, fields: [draft.fields[0], draft.fields[0]] }).success).toBe(false)
    expect(draftSchema.safeParse({ ...draft, script: 'alert(1)' }).success).toBe(false)
    expect(draftSchema.safeParse({ ...draft, fields: [{ ...draft.fields[0], kind: 'iframe' }] }).success).toBe(false)
    expect(draftSchema.safeParse({ ...draft, fields: Array.from({ length: 13 }, (_,i) => ({ ...draft.fields[0], id: `field-${i}` })) }).success).toBe(false)
  })
  it('escapes generated code rather than interpolating executable user content', () => {
    const draft = starterDraft('settings')
    draft.title = '</h2><script>alert("bad")</script>{process.exit()}'
    const code = exportReact(draft)
    expect(code).not.toContain('<script>')
    expect(code).toContain('\\u003cscript\\u003e')
    expect(code).toContain('import { Input } from \'rillmark/input\'')
    expect(code).toContain('onSubmit?.(new FormData(event.currentTarget))')
  })
})
