import { defineTool } from 'eve/tools'
import { mutationSchema } from '../../lib/draft'
export default defineTool({ description: 'Save a revised screen in this conversation. Supply the latest expectedRevision and a concise change summary. The previous revision is retained for undo.', inputSchema: mutationSchema, async execute({ expectedRevision, draft, summary }, ctx) { const { saveDraft } = await import('../../lib/database'); return saveDraft(ctx.session.id, expectedRevision, draft, summary, ctx.callId) } })
