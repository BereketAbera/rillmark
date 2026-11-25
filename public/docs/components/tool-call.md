# ToolCall

Visible progress for work behind a response.

Use actual runtime state and human-readable details. Native disclosure supports keyboard interaction. Never expose secrets or private reasoning in tool details.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/tool-call`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
import { ToolCall } from 'rillmark/tool-call'
export default function ToolCallDemo() { return <ToolCall title="Search component guidance" state="completed"><p>Found three passages from Rillmark documentation.</p></ToolCall> }

```

## API

Exports (generated from TypeScript): `ToolCall`. Native element and underlying Radix props are forwarded.

Locally declared props (generated):

| Component.prop | Type | Requirement/default | Description |
|---|---|---|---|
| ToolCall.title | `ReactNode` | Required |  |
| ToolCall.state | `"pending" \| "running" \| "completed" \| "failed" \| "cancelled" \| "blocked"` | Required |  |
| ToolCall.statusLabel | `string` | Optional |  |

[Readable source](../../source/tool-call.tsx)
