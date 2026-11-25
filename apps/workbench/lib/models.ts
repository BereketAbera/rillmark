import { z } from 'zod'
const exactModel = z.string().regex(/^[a-z0-9][a-z0-9._-]*\/[a-zA-Z0-9][a-zA-Z0-9._:-]*$/)
const modelSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,60}$/), label: z.string().min(1).max(80),
  provider: z.enum(['openrouter', 'openai', 'anthropic', 'gateway']), model: z.string().min(1).max(120).optional(),
  contextWindowTokens: z.number().int().min(8000).max(1000000).default(32000),
  routing: z.object({ costTier: z.enum(['low','medium','high']), allowedModels: z.array(exactModel).min(1).max(12) }).strict().optional(),
}).strict().superRefine((item, ctx) => {
  if (['gateway','openrouter'].includes(item.provider) && !item.model) ctx.addIssue({code:'custom',message:'Gateway models need a provider/model identifier.'})
  if (item.provider === 'openrouter' && !exactModel.safeParse(item.model).success) ctx.addIssue({code:'custom',message:'OpenRouter requires an exact provider/model ID.'})
  if ((item.model === 'openrouter/auto') !== Boolean(item.routing) || (item.routing && item.provider !== 'openrouter')) ctx.addIssue({code:'custom',message:'Auto needs an explicit routing policy; manual models cannot have one.'})
  if (item.routing?.allowedModels.some((id) => id.startsWith('openrouter/'))) ctx.addIssue({code:'custom',message:'Auto must select concrete models, not another router.'})
})
export type ModelOption = z.infer<typeof modelSchema>
// Verified against OpenRouter's public tool-capability catalog on 2026-11-25.
const manualDefaults = [
  {id:'haiku',label:'Claude Haiku 5.5',provider:'openrouter',model:'anthropic/claude-haiku-5.5'},
  {id:'sol',label:'GPT-6.2 Sol',provider:'openrouter',model:'openai/gpt-6.2-sol'},
  {id:'sonnet',label:'Claude Sonnet 5.5',provider:'openrouter',model:'anthropic/claude-sonnet-5.5'},
]
export function modelOptions(): ModelOption[] {
  const configured = process.env.WORKBENCH_MODELS
  const options = z.array(modelSchema).min(1).max(12).parse(configured ? JSON.parse(configured) : [
    ...[['auto','Auto · Balanced','medium'],['auto-economy','Auto · Economy','low'],['auto-quality','Auto · Quality','high']].map(([id,label,costTier]) => ({id,label,provider:'openrouter',model:'openrouter/auto',routing:{costTier,allowedModels:manualDefaults.map((option) => option.model)}})),
    ...manualDefaults,
  ])
  if (new Set(options.map((option) => option.id)).size !== options.length) throw new Error('WORKBENCH_MODELS IDs must be unique.')
  const manualModels = new Set(options.filter((option) => option.provider === 'openrouter' && !option.routing).map((option) => option.model))
  if (options.some((option) => option.routing?.allowedModels.some((id) => !manualModels.has(id)))) throw new Error('Every Auto candidate must also appear as a manual OpenRouter model.')
  return options
}
export function modelAvailable(option: ModelOption) { const key = process.env[option.provider === 'openrouter' ? 'OPENROUTER_API_KEY' : option.provider === 'anthropic' ? 'ANTHROPIC_API_KEY' : option.provider === 'gateway' ? 'AI_GATEWAY_API_KEY' : 'OPENAI_API_KEY']?.trim(); return Boolean(key && !key.startsWith('replace-')) }
export function defaultModel() {
  const options = modelOptions()
  return options.find((option) => option.id === process.env.DEFAULT_MODEL && modelAvailable(option)) ?? options.find(modelAvailable) ?? options[0]
}
export async function sessionModel(sessionId: string): Promise<ModelOption> {
  const { database } = await import('./database')
  const result = await database().query('SELECT model_id FROM wb_sessions WHERE id=$1', [sessionId])
  const selectedId = result.rows[0]?.model_id
  const selected = selectedId ? modelOptions().find((option) => option.id === selectedId) : defaultModel()
  if (!selected || !modelAvailable(selected)) throw new Error('The selected model is unavailable. Choose a configured model for this conversation.')
  return selected
}
export async function turnModel(sessionId: string, turnId: string): Promise<ModelOption> {
  const { database } = await import('./database')
  const saved = await database().query('SELECT selection FROM wb_turn_models WHERE session_id=$1 AND turn_id=$2', [sessionId,turnId])
  if (saved.rows[0]) return modelSchema.parse(saved.rows[0].selection)
  const selected = await sessionModel(sessionId)
  await database().query('INSERT INTO wb_turn_models(session_id,turn_id,selection) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [sessionId,turnId,JSON.stringify(selected)])
  return modelSchema.parse((await database().query('SELECT selection FROM wb_turn_models WHERE session_id=$1 AND turn_id=$2', [sessionId,turnId])).rows[0].selection)
}
