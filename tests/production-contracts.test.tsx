import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { Combobox } from 'rillmark/combobox'
import { Pagination } from 'rillmark/pagination'
import { Progress } from 'rillmark/progress'

const options = [{ value: 'one', label: 'First' }, { value: 'two', label: 'Second' }]

it('preserves the combobox selection when native reset is cancelled', async () => {
  const user = userEvent.setup()
  render(<form aria-label="Settings" onReset={(event) => event.preventDefault()}><Combobox aria-label="Choice" options={options} defaultValue="one" /><button type="reset">Reset</button></form>)
  await user.click(screen.getByRole('combobox'))
  await user.click(screen.getByRole('option', { name: 'Second' }))
  await user.click(screen.getByRole('button', { name: 'Reset' }))
  expect(screen.getByRole('combobox')).toHaveValue('Second')
})

it('submits and resets a combobox associated with an external form', async () => {
  const user = userEvent.setup()
  render(<><form id="settings" aria-label="Settings" /><Combobox form="settings" name="choice" aria-label="Choice" options={options} defaultValue="one" /></>)
  const form = screen.getByRole('form', { name: 'Settings' }) as HTMLFormElement
  expect(new FormData(form).get('choice')).toBe('one')
  await user.click(screen.getByRole('combobox'))
  await user.click(screen.getByRole('option', { name: 'Second' }))
  expect(new FormData(form).get('choice')).toBe('two')
  await act(async () => form.reset())
  expect(screen.getByRole('combobox')).toHaveValue('First')
  expect(new FormData(form).get('choice')).toBe('one')
})

it('does not select a combobox option with Enter during IME composition', async () => {
  const user = userEvent.setup()
  const change = vi.fn()
  render(<Combobox aria-label="Choice" options={options} onValueChange={change} />)
  const input = screen.getByRole('combobox')
  await user.click(input)
  await user.keyboard('{ArrowDown}')
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  expect(change).not.toHaveBeenCalled()
  expect(input).toHaveAttribute('aria-expanded', 'true')
})

it('normalizes non-finite and fractional pagination inputs', () => {
  const change = vi.fn()
  const { rerender } = render(<Pagination page={NaN} pageCount={Infinity} onPageChange={change} />)
  expect(screen.getByRole('navigation')).toHaveTextContent('Page 1 of 1')
  expect(screen.getByRole('button', { name: /Next/ })).toBeDisabled()
  rerender(<Pagination page={2.8} pageCount={4.9} onPageChange={change} />)
  fireEvent.click(screen.getByRole('button', { name: /Next/ }))
  expect(change).toHaveBeenCalledWith(3)
})

it('keeps invalid progress inputs out of DOM values and widths', () => {
  const { rerender } = render(<Progress aria-label="Indexing" max={Infinity} value={NaN} />)
  const progress = screen.getByRole('progressbar')
  expect(progress).toHaveAttribute('aria-valuemax', '100')
  expect(progress).not.toHaveAttribute('aria-valuenow')
  expect(progress.innerHTML).not.toMatch(/NaN|Infinity/)
  rerender(<Progress aria-label="Indexing" max={20} value={30} />)
  expect(progress).toHaveAttribute('aria-valuenow', '20')
})
