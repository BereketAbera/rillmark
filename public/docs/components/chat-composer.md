# ChatComposer

A familiar place to ask and refine.

Control value and onValueChange; onSend receives trimmed text. Enter sends, Shift+Enter inserts a line, and IME composition stays native. Set busy and onStop during generation; report failures alongside the composer.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/chat-composer`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
import { useState } from 'react'
import { ChatComposer } from 'rillmark/chat-composer'
export default function ChatComposerDemo() {
  const [value, setValue] = useState('')
  const [sent, setSent] = useState('')
  return <div><ChatComposer value={value} onValueChange={setValue} onSend={(text) => { setSent(text); setValue('') }} placeholder="Ask about your interface…" /><p role="status">{sent && `Submitted locally: ${sent}`}</p></div>
}

```

## API

Exports (generated from TypeScript): `ChatComposer`. Native element and underlying Radix props are forwarded.

Locally declared props (generated):

| Component.prop | Type | Requirement/default | Description |
|---|---|---|---|
| ChatComposer.value | `string` | Required |  |
| ChatComposer.onValueChange | `(value: string) => void` | Required |  |
| ChatComposer.onSend | `(value: string) => void` | Required |  |
| ChatComposer.onStop | `(() => void)` | Optional |  |
| ChatComposer.busy | `boolean` | false |  |
| ChatComposer.disabled | `boolean` | false |  |
| ChatComposer.label | `string` | Message |  |
| ChatComposer.sendLabel | `string` | Send message |  |
| ChatComposer.stopLabel | `string` | Stop response |  |
| ChatComposer.hint | `string` | Enter to send · Shift+Enter for a new line |  |
| ChatComposer.maxLength | `number` | 8000 |  |
| ChatComposer.placeholder | `string` | Optional |  |

[Readable source](../../source/chat-composer.tsx)
