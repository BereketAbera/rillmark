import { defineAgent } from 'eve'
import { defineDynamic } from 'eve/models'
import { openai } from 'eve/models/openai'
import { anthropic } from 'eve/models/anthropic'
import { openRouterModel } from '../lib/openrouter'

export default defineAgent({
  model: defineDynamic(async (ctx) => {
    const choice = await ctx.memo(ctx.turn?.id ?? null, async () => { const { turnModel } = await import('../lib/models'); return turnModel(ctx.session.id, ctx.turn?.id ?? 'initial') })
    return { model: choice.provider === 'openrouter' ? openRouterModel(choice,{sessionId:ctx.session.id,turnId:ctx.turn?.id ?? null}) : choice.provider === 'gateway' ? choice.model! : choice.provider === 'anthropic' ? anthropic(choice.model) : openai(choice.model), modelContextWindowTokens: choice.contextWindowTokens }
  }),
  defaultTools: false,
  tool: false,
  limits: { sessionUsage: ({ window }) => window.inputTokens - window.cacheReadTokens > 150000 || window.outputTokens > 20000, sessionTimeoutMs: 30 * 24 * 60 * 60 * 1000 },
})
