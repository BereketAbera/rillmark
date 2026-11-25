import { defineTool } from 'eve/tools'
import { z } from 'zod'
export default defineTool({ description: 'Read real Rillmark exports, local props, source and compiled example. Inherited native/Radix APIs are not fully enumerated.', inputSchema: z.object({ name: z.string().regex(/^[a-z-]{1,60}$/) }).strict(), async execute({ name }) { const { componentContract } = await import('../../lib/corpus'); return componentContract(name) } })
