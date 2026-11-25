import { Conversation, Message } from 'rillmark/conversation'
export default function ConversationDemo() { return <Conversation><Message author="You" tone="user">Which control suits a short list?</Message><Message author="Assistant">Use a Select for one choice from a compact list.</Message></Conversation> }
