export type ModelCall = {
  id: string; sessionId: string; turnId: string | null; selection: string; requestedModel: string;
  actualModel: string | null; generationId: string | null; provider: string | null;
  state: 'running' | 'completed' | 'failed' | 'cancelled'; startedAt: string; durationMs: number;
  inputTokens: number | null; outputTokens: number | null; costUsd: number | null;
}
export async function recordModelCall(call: ModelCall) {
  const { database } = await import('./database')
  await database().query(`INSERT INTO wb_model_calls(id,session_id,payload,started_at) VALUES($1,$2,$3,$4)
    ON CONFLICT(id) DO UPDATE SET payload=EXCLUDED.payload`,[call.id,call.sessionId,JSON.stringify(call),call.startedAt])
}
