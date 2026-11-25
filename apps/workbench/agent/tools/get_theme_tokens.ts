import { defineTool } from 'eve/tools'
import { z } from 'zod'
export default defineTool({ description: 'Read canonical theme tokens and preset overrides.', inputSchema: z.object({}).strict(), async execute() { const { readData } = await import('../../lib/corpus'); return readData('tokens') } })
