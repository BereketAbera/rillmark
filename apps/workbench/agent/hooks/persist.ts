import { defineHook } from 'eve/hooks'

export default defineHook({
  events: {
    async 'session.started'(_event, ctx) {
      const { database } = await import('../../lib/database')
      await database().query('INSERT INTO wb_sessions(id) VALUES($1) ON CONFLICT(id) DO NOTHING', [ctx.session.id])
    },
    async 'turn.settled'(event, ctx) {
      const { database } = await import('../../lib/database')
      await database().query('UPDATE wb_sessions SET updated_at=now() WHERE id=$1', [ctx.session.id])
      console.info(JSON.stringify({ event: event.type, sessionId: ctx.session.id, at: ctx.now.toISOString() }))
    },
    async 'model.started'(_event, ctx) {
      const { database } = await import('../../lib/database')
      await database().query('INSERT INTO wb_run_events(session_id,turn_id,event_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [ctx.session.id, ctx.turn?.id ?? 'initial', ctx.occurrence.idempotencyKey])
      const count = await database().query('SELECT count(*)::int AS count FROM wb_run_events WHERE session_id=$1 AND turn_id=$2', [ctx.session.id, ctx.turn?.id ?? 'initial'])
      if (count.rows[0].count > 10) ctx.cancel('This turn reached its model-call limit. Please narrow the request.')
    },
    'usage.recorded'(event, ctx) {
      console.info(JSON.stringify({ event: event.type, sessionId: ctx.session.id, turnId: ctx.turn?.id, usage: event.data.usage, at: ctx.now.toISOString() }))
    },
  },
})
