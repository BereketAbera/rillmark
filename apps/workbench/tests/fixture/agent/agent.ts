import { defineAgent } from 'eve'
import { mockModel } from 'eve/evals'
import { starterDraft } from '../../../lib/draft'

// This separate agent is only loaded by the test runner. It calls the real tools and database.
export default defineAgent({ defaultTools: false, tool: false, model: mockModel(async ({ toolResults, lastUserMessage }) => {
  if (lastUserMessage?.includes('slow response')) await new Promise((resolve) => setTimeout(resolve, 5000))
  const names = toolResults.map((result) => result.name)
  if (!names.includes('search_guidance')) return { toolCalls: [{ name: 'search_guidance', input: { query: lastUserMessage?.includes('unmatched references') ? 'zzqxvplmokn' : 'Field label' } }] }
  if (!names.includes('get_component_contract')) return { toolCalls: [{ name: 'get_component_contract', input: { name: 'field' } }] }
  if (!names.includes('create_screen_draft')) return { toolCalls: [{ name: 'create_screen_draft', input: starterDraft('settings') }] }
  const result = toolResults.find((result) => result.name === 'search_guidance')?.output as { sources?: { url: string }[] } | undefined
  if (result?.sources?.length === 0) return 'Fixture response: a draft was created without matching reference passages.'
  return `Fixture response: your settings screen is ready. Labels are connected through [Field guidance](${result?.sources?.[0]?.url}).`
}) })
