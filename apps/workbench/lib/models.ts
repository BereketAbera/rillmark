import { z } from 'zod'
const modelSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,60}$/), label: z.string().min(1).max(80),
  provider: z.enum(['openai', 'anthropic', 'gateway']), model: z.string().min(1).max(120).optional(),
  contextWindowTokens: z.number().int().min(8000).max(1000000).default(32000),
}).strict().refine((item) => item.provider !== 'gateway' || Boolean(item.model), 'Gateway models need a provider/model identifier.')
export type ModelOption = z.infer<typeof modelSchema>
export function modelOptions(): ModelOption[] {
  const configured = process.env.WORKBENCH_MODELS
  const options = z.array(modelSchema).min(1).max(12).parse(configured ? JSON.parse(configured) : [
    { id: 'openai', label: 'OpenAI default', provider: 'openai', model: process.env.AI_PROVIDER !== 'anthropic' && process.env.AI_PROVIDER !== 'gateway' ? process.env.CHAT_MODEL || undefined : undefined },
    { id: 'anthropic', label: 'Anthropic default', provider: 'anthropic', model: process.env.AI_PROVIDER === 'anthropic' ? process.env.CHAT_MODEL || undefined : undefined },
    ...(process.env.AI_PROVIDER === 'gateway' && process.env.CHAT_MODEL ? [{ id: 'gateway', label: 'Gateway model', provider: 'gateway', model: process.env.CHAT_MODEL }] : []),
  ])
  if (new Set(options.map((option) => option.id)).size !== options.length) throw new Error('WORKBENCH_MODELS IDs must be unique.')
  return options
}
export function modelAvailable(option: ModelOption) { return Boolean(process.env[option.provider === 'anthropic' ? 'ANTHROPIC_API_KEY' : option.provider === 'gateway' ? 'AI_GATEWAY_API_KEY' : 'OPENAI_API_KEY']) }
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
