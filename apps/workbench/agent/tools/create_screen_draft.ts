import { defineTool } from 'eve/tools'
import { draftSchema } from '../../lib/draft'
export default defineTool({ description: 'Create the first screen draft in this conversation. Fails if one already exists; use update_screen_draft for existing drafts.', inputSchema: draftSchema, async execute(draft, ctx) { const { saveDraft } = await import('../../lib/database'); return saveDraft(ctx.session.id, 0, draft, 'Created screen draft', ctx.callId) } })
