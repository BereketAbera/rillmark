# Conversation

A readable conversation with clear authorship.

Compose Message inside Conversation. Announce turn status separately; do not make every streamed token a live announcement. The application owns scroll behavior and history.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/conversation`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
import { Conversation, Message } from 'rillmark/conversation'
export default function ConversationDemo() { return <Conversation><Message author="You" tone="user">Which control suits a short list?</Message><Message author="Assistant">Use a Select for one choice from a compact list.</Message></Conversation> }

```

## API

Exports (generated from TypeScript): `Conversation`, `Message`. Native element and underlying Radix props are forwarded.

Locally declared props (generated):

| Component.prop | Type | Requirement/default | Description |
|---|---|---|---|
| Message.author | `string` | Required |  |
| Message.tone | `"user" \| "assistant"` | assistant |  |

[Readable source](../../source/conversation.tsx)
