import { defineTool } from 'eve/tools'
import { z } from 'zod'
export default defineTool({ description: 'Read this conversation’s latest screen draft and revision before editing it.', inputSchema: z.object({}).strict(), async execute(_input, ctx) { const { getDraft } = await import('../../lib/database'); return { current: await getDraft(ctx.session.id) } } })
