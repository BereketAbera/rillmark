import { modelOptions } from '../lib/models'
import { embeddingConfiguration } from '../lib/retrieval'

// Public metadata only: no Authorization header and no billable inference requests.
async function catalog(path:string) {
  const response=await fetch(`https://openrouter.ai/api/v1/${path}`,{signal:AbortSignal.timeout(30000)})
  if(!response.ok) throw new Error(`OpenRouter catalog returned ${response.status}.`)
  return (await response.json()).data as {id:string;context_length:number;supported_parameters:string[]}[]
}
const [models,embeddings]=await Promise.all([catalog('models'),catalog('embeddings/models')])
const options=modelOptions().filter((choice)=>choice.provider==='openrouter')
for(const choice of options) {
  if(!models.some((model)=>model.id===choice.model)) throw new Error(`Model no longer listed: ${choice.model}`)
  for(const id of choice.routing?.allowedModels ?? [choice.model!]) {
    const model=models.find((item)=>item.id===id)
    if(!model?.supported_parameters.includes('tools')) throw new Error(`Tool calling not advertised: ${id}`)
    if(model.context_length<choice.contextWindowTokens) throw new Error(`Configured context exceeds the catalog limit: ${id}`)
  }
}
const embedding=embeddingConfiguration()
if(embedding.identity.startsWith('openrouter:')&&!embeddings.some((item)=>`openrouter:${item.id}`===embedding.identity)) throw new Error('The configured embedding model is not in the catalog.')
console.log(JSON.stringify({checkedAt:new Date().toISOString(),choices:options.map(({id,model})=>({id,model})),embedding:embedding.identity,credentialConfigured:embedding.configured,liveInference:false},null,2))
