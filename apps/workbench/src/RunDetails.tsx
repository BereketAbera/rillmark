import type { ModelCall } from '../lib/model-calls'

export function RunDetails({calls,fixture}:{calls:ModelCall[];fixture:boolean}) {
  return <details className="run-details"><summary>Run details <span>{calls.length ? `${calls.length} model ${calls.length === 1 ? 'call' : 'calls'}` : ''}</span></summary>
    <p>{fixture ? 'Test fixture — no paid model calls are made.' : 'Provider-reported results for the latest 30 model calls. Auto can choose a different model on each call. Costs exclude embeddings.'}</p>
    {!calls.length && <p>Model, token and cost details will appear after a live request.</p>}
    <ol>{calls.map((call) => <li key={call.id}>
      <div className="run-heading"><strong>{call.actualModel ?? 'Model not reported'}</strong><span>{call.state}</span></div>
      <p>{call.selection}{call.provider ? ` · ${call.provider}` : ''}</p>
      <dl><div><dt>Input</dt><dd>{call.inputTokens?.toLocaleString() ?? 'Not reported'}</dd></div><div><dt>Output</dt><dd>{call.outputTokens?.toLocaleString() ?? 'Not reported'}</dd></div><div><dt>Duration</dt><dd>{(call.durationMs/1000).toFixed(1)}s</dd></div><div><dt>Cost</dt><dd>{call.costUsd === null ? 'Not reported' : `$${call.costUsd.toFixed(6)}`}</dd></div></dl>
    </li>)}</ol>
  </details>
}
