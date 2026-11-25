import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, vi } from 'vitest'
import { ChatComposer } from 'rillmark/chat-composer'
import { ToolCall } from 'rillmark/tool-call'

it('sends text once, preserves newlines and IME, and exposes stop while busy', async () => {
  const send = vi.fn(), stop = vi.fn()
  function Form({ busy = false }: { busy?: boolean }) { const [value, setValue] = useState(''); return <ChatComposer value={value} onValueChange={setValue} onSend={send} busy={busy} onStop={stop} /> }
  const user = userEvent.setup()
  const { rerender } = render(<Form />)
  const input = screen.getByRole('textbox', { name: 'Message' })
  await user.type(input, 'First line')
  await user.keyboard('{Shift>}{Enter}{/Shift}second')
  expect(send).not.toHaveBeenCalled()
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  expect(send).not.toHaveBeenCalled()
  await user.keyboard('{Enter}')
  expect(send).toHaveBeenCalledExactlyOnceWith('First line\nsecond')
  rerender(<Form busy />)
  await user.click(screen.getByRole('button', { name: 'Stop response' }))
  expect(stop).toHaveBeenCalledOnce()
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(send).toHaveBeenCalledTimes(1)
})

it('communicates failed tool state in text and supports native disclosure', async () => {
  render(<ToolCall title="Search guidance" state="failed"><p>Connection timed out. Try again.</p></ToolCall>)
  const summary = screen.getByText('Search guidance').closest('summary')!
  expect(summary).toHaveTextContent('Failed')
  await userEvent.click(summary)
  expect(summary.parentElement).toHaveAttribute('open')
})
