import { afterEach, expect, it, vi } from 'vitest'
import { embedMany, generateText, streamText } from 'ai'
import { modelOptions, defaultModel, modelAvailable } from '../lib/models'
import { openRouterClient, openRouterModel } from '../lib/openrouter'
import { embeddingConfiguration } from '../lib/retrieval'
import type { ModelCall } from '../lib/model-calls'

afterEach(() => vi.unstubAllEnvs())
const scope = {sessionId:'fixture-session',turnId:'turn_1'}
function fixture() {
  vi.stubEnv('WORKBENCH_MODELS',''); vi.stubEnv('DEFAULT_MODEL','auto'); vi.stubEnv('OPENROUTER_API_KEY','fixture-key')
  const records: ModelCall[] = [], requests: {url:string;body:Record<string,unknown>;headers:Headers}[] = []
  return {records,requests,record:async (call: ModelCall) => { records.push(call) },capture: (url:unknown,init?:RequestInit) => requests.push({url:String(url),body:JSON.parse(String(init?.body)),headers:new Headers(init?.headers)})}
}
it('defaults to bounded Auto choices and requires only the OpenRouter key', () => {
  fixture()
  const options=modelOptions()
  expect(defaultModel().id).toBe('auto')
  expect(options).toHaveLength(6)
  expect(options.every(modelAvailable)).toBe(true)
  expect(options[0].routing?.allowedModels).toEqual(options.slice(3).map((option)=>option.model))
  vi.stubEnv('OPENROUTER_API_KEY','')
  expect(options.some(modelAvailable)).toBe(false)
  vi.stubEnv('EMBEDDING_PROVIDER','openrouter'); vi.stubEnv('EMBEDDING_MODEL','openai/text-embedding-3-small')
  expect(embeddingConfiguration().configured).toBe(false)
  vi.stubEnv('OPENROUTER_API_KEY','fixture-key')
  expect(embeddingConfiguration().identity).toBe('openrouter:openai/text-embedding-3-small')
})
it('rejects unrestricted or nested routers and ambiguous embedding providers', () => {
  fixture()
  for(const routing of [undefined,{costTier:'medium',allowedModels:['anthropic/*']},{costTier:'medium',allowedModels:['openrouter/auto']},{costTier:'medium',allowedModels:['openai/not-in-manual-list']}]) {
    vi.stubEnv('WORKBENCH_MODELS',JSON.stringify([{id:'auto',label:'Auto',provider:'openrouter',model:'openrouter/auto',routing}]))
    expect(()=>modelOptions()).toThrow()
  }
  vi.stubEnv('EMBEDDING_PROVIDER','typo'); expect(()=>embeddingConfiguration()).toThrow()
  vi.stubEnv('EMBEDDING_PROVIDER','openrouter');vi.stubEnv('EMBEDDING_MODEL','openrouter/auto');expect(()=>embeddingConfiguration()).toThrow()
})
it('sends Auto policy and tools through the official adapter and records the actual model and cost', async () => {
  const f=fixture()
  const model=openRouterModel(modelOptions()[0],scope,{record:f.record,fetch:async (url,init) => {
    f.capture(url,init)
    return Response.json({id:'gen-fixture',model:'anthropic/claude-haiku-5.5',provider:'Fixture Provider',created:1700000000,choices:[{index:0,finish_reason:'tool_calls',message:{role:'assistant',content:null,tool_calls:[{id:'call-fixture',type:'function',function:{name:'lookup',arguments:'{"query":"Field"}'}}]}}],usage:{prompt_tokens:25,completion_tokens:8,total_tokens:33,cost:0.00042}})
  }})
  const {z}=await import('zod')
  const result=await generateText({model,prompt:'Find Field guidance',maxRetries:0,maxOutputTokens:9999,tools:{lookup:{inputSchema:z.object({query:z.string()})}}})
  expect(result.toolCalls[0].input).toEqual({query:'Field'})
  expect(f.requests[0].url).toBe('https://openrouter.ai/api/v1/chat/completions')
  expect(f.requests[0].headers.get('authorization')).toBe('Bearer fixture-key')
  expect(f.requests[0].body).toMatchObject({model:'openrouter/auto',max_tokens:4096,provider:{require_parameters:true},plugins:[{id:'auto-router',cost_tier:'medium',allowed_models:modelOptions()[0].routing!.allowedModels}]})
  expect(f.records.at(-1)).toMatchObject({actualModel:'anthropic/claude-haiku-5.5',generationId:'gen-fixture',inputTokens:25,outputTokens:8,costUsd:0.00042,state:'completed'})
  expect(JSON.stringify(f.records)).not.toContain('Find Field guidance')
  expect(JSON.stringify(f.records)).not.toContain('fixture-key')
})
it('streams text, forwards the chosen-model identity and does not add Auto to manual requests', async () => {
  const f=fixture()
  const model=openRouterModel(modelOptions()[3],scope,{record:f.record,fetch:async(url,init)=>{
    f.capture(url,init)
    const base={id:'gen-stream',model:'anthropic/claude-haiku-5.5',created:1700000000}
    const events=[{...base,choices:[{index:0,delta:{role:'assistant',content:'Hello'},finish_reason:null}]},{...base,choices:[{index:0,delta:{},finish_reason:'stop'}],usage:{prompt_tokens:10,completion_tokens:1,total_tokens:11,cost:0.0001}}]
    return new Response(events.map((event)=>`data: ${JSON.stringify(event)}\n\n`).join('')+'data: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}})
  }})
  const result=streamText({model,prompt:'Hello',maxRetries:0})
  let text='';for await(const part of result.textStream) text+=part
  expect(text).toBe('Hello')
  expect(f.requests[0].body.plugins).toBeUndefined()
  expect(f.records.at(-1)).toMatchObject({actualModel:'anthropic/claude-haiku-5.5',generationId:'gen-stream',state:'completed',costUsd:0.0001})
})
it('cancels the upstream stream and retains unknown usage as unknown', async () => {
  const f=fixture();let cancelled=false
  const upstream=new ReadableStream<Uint8Array>({start(controller){controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({id:'gen-cancel',model:'anthropic/claude-haiku-5.5',created:1700000000,choices:[{index:0,delta:{role:'assistant',content:'Hello'},finish_reason:null}]})}\n\n`))},cancel(){cancelled=true}})
  const model=openRouterModel(modelOptions()[0],scope,{record:f.record,fetch:async()=>new Response(upstream,{headers:{'content-type':'text/event-stream'}})})
  const result=await model.doStream({prompt:[{role:'user',content:[{type:'text',text:'Hello'}]}]})
  const reader=result.stream.getReader();await reader.read();await reader.cancel()
  await vi.waitFor(()=>expect(cancelled).toBe(true))
  expect(f.records.at(-1)).toMatchObject({state:'cancelled',costUsd:null,inputTokens:null})
})
it('reports unavailable credentials and rate limits as failures without fabricated usage', async () => {
  const f=fixture()
  const model=openRouterModel(modelOptions()[0],scope,{record:f.record,fetch:async()=>Response.json({error:{message:'Rate limited',code:429}},{status:429})})
  await expect(generateText({model,prompt:'Hello',maxRetries:0})).rejects.toThrow()
  expect(f.records.at(-1)).toMatchObject({state:'failed',actualModel:null,costUsd:null,inputTokens:null})
})
it('uses the same credential for batched embeddings without Auto routing parameters', async () => {
  const f=fixture()
  const provider=openRouterClient({fetch:async(url,init)=>{
    f.capture(url,init)
    return Response.json({object:'list',model:'openai/text-embedding-3-small',data:[{object:'embedding',index:0,embedding:[1,0,0]},{object:'embedding',index:1,embedding:[0,1,0]}],usage:{prompt_tokens:4,total_tokens:4}})
  }})
  const result=await embedMany({model:provider.textEmbeddingModel('openai/text-embedding-3-small'),values:['one','two'],maxRetries:0})
  expect(result.embeddings).toEqual([[1,0,0],[0,1,0]])
  expect(f.requests[0].url).toBe('https://openrouter.ai/api/v1/embeddings')
  expect(f.requests[0].headers.get('authorization')).toBe('Bearer fixture-key')
  expect(f.requests[0].body).toMatchObject({model:'openai/text-embedding-3-small',input:['one','two']})
  expect(f.requests[0].body.plugins).toBeUndefined()
})
