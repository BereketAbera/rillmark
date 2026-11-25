import { useState } from 'react'
import { ChatComposer } from 'rillmark/chat-composer'
export default function ChatComposerDemo() {
  const [value, setValue] = useState('')
  const [sent, setSent] = useState('')
  return <div><ChatComposer value={value} onValueChange={setValue} onSend={(text) => { setSent(text); setValue('') }} placeholder="Ask about your interface…" /><p role="status">{sent && `Submitted locally: ${sent}`}</p></div>
}
