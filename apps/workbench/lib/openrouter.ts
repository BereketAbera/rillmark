import { randomUUID } from 'node:crypto'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import { wrapLanguageModel, type LanguageModelMiddleware } from 'ai'
import type { ModelOption } from './models'
import { recordModelCall, type ModelCall } from './model-calls'

type Options = { apiKey?: string; fetch?: typeof fetch; record?: (call: ModelCall) => Promise<void> }
const object = (value: unknown): Record<string, unknown> => value && typeof value === 'object' ? value as Record<string, unknown> : {}
const count = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null

export function openRouterClient(options: Options = {}) {
  return createOpenRouter({ apiKey: options.apiKey ?? process.env.OPENROUTER_API_KEY, compatibility:'strict', appName:'Rillmark Workbench', fetch:options.fetch })
}

export function openRouterModel(choice: ModelOption, scope: {sessionId:string;turnId:string|null}, options: Options = {}) {
  const model = openRouterClient(options).chat(choice.model!, {
    usage: {include:true},
    provider: {require_parameters:true},
    // Typed plugin settings currently omit cost_tier. The official adapter documents extraBody pass-through.
    extraBody: choice.routing ? {plugins:[{id:'auto-router',cost_tier:choice.routing.costTier,allowed_models:choice.routing.allowedModels}]} : undefined,
  })
  const record = options.record ?? recordModelCall
  function observation() {
    const started = Date.now()
    const call: ModelCall = {id:randomUUID(),...scope,selection:choice.label,requestedModel:choice.model!,actualModel:null,generationId:null,provider:null,state:'running',startedAt:new Date(started).toISOString(),durationMs:0,inputTokens:null,outputTokens:null,costUsd:null}
    const save = async () => {
      call.durationMs = Date.now()-started
      try { await record({...call}) } catch { console.error(JSON.stringify({event:'workbench.model-metadata.failed',sessionId:scope.sessionId,callId:call.id})) }
    }
    const metadata = (value: unknown, usage?: unknown) => {
      const router = object(object(value).openrouter), tokens = object(usage)
      if (typeof router.provider === 'string') call.provider = router.provider
      call.costUsd = count(object(router.usage).cost)
      call.inputTokens = count(object(tokens.inputTokens).total)
      call.outputTokens = count(object(tokens.outputTokens).total)
    }
    return {call,save,metadata}
  }
  const middleware: LanguageModelMiddleware = {
    transformParams: async ({params}) => ({...params,maxOutputTokens:Math.min(params.maxOutputTokens ?? 4096,4096)}),
    wrapGenerate: async ({doGenerate,params}) => {
      const {call,save,metadata} = observation(); await save()
      try {
        const result = await doGenerate()
        call.actualModel=result.response?.modelId ?? null; call.generationId=result.response?.id ?? null
        metadata(result.providerMetadata,result.usage); call.state='completed'; await save(); return result
      } catch (error) { call.state=params.abortSignal?.aborted ? 'cancelled' : 'failed'; await save(); throw error }
    },
    wrapStream: async ({doStream,params}) => {
      const {call,save,metadata} = observation(); await save()
      try {
        const result = await doStream(), reader = result.stream.getReader()
        let settled = false, finished = false
        const settle = async (state: ModelCall['state']) => { if(settled) return; settled=true; call.state=state; await save() }
        const stream = new ReadableStream({
          async pull(controller) {
            try {
              const next = await reader.read()
              if (next.done) { await settle(call.state==='failed' || !finished ? 'failed' : 'completed'); controller.close(); return }
              const part = next.value
              if(part.type==='response-metadata') { if(part.modelId) call.actualModel=part.modelId; if(part.id) call.generationId=part.id }
              if(part.type==='finish') { finished=true; metadata(part.providerMetadata,part.usage) }
              if(part.type==='error') call.state='failed'
              controller.enqueue(part)
            } catch(error) { await settle(params.abortSignal?.aborted ? 'cancelled' : 'failed'); controller.error(error) }
          },
          async cancel(reason) { await settle('cancelled'); await reader.cancel(reason) },
        })
        return {...result,stream}
      } catch(error) { call.state=params.abortSignal?.aborted ? 'cancelled' : 'failed'; await save(); throw error }
    },
  }
  return wrapLanguageModel({model,middleware})
}
