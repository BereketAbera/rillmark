import { act } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { Field } from 'rillmark/field'
import { Input } from 'rillmark/input'
import { Combobox } from 'rillmark/combobox'
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from 'rillmark/dialog'
import userEvent from '@testing-library/user-event'

it('hydrates labeled controls and a portal trigger without recoverable errors', async () => {
  const ui = <><Field label="Name" description="Your display name"><Input defaultValue="Ada" /></Field><Field label="Role"><Combobox options={[{ value:'maker',label:'Maker' }]} defaultValue="maker" /></Field><Dialog><DialogTrigger>Open details</DialogTrigger><DialogContent><DialogTitle>Details</DialogTitle><DialogDescription>Review the screen.</DialogDescription></DialogContent></Dialog></>
  const host = document.createElement('div'); host.innerHTML = renderToString(ui); document.body.append(host)
  const errors: unknown[] = []
  let root: ReturnType<typeof hydrateRoot>
  await act(async () => { root = hydrateRoot(host,ui,{ onRecoverableError: (error) => errors.push(error) }) })
  const input = host.querySelector('input')!
  expect(host.querySelector('label')?.htmlFor).toBe(input.id)
  expect(input.value).toBe('Ada')
  const trigger = host.querySelector('button')!
  await userEvent.click(trigger)
  expect(document.querySelector('[role="dialog"]')).toHaveTextContent('Details')
  await userEvent.keyboard('{Escape}')
  expect(trigger).toHaveFocus()
  expect(errors).toEqual([])
  await act(async () => root!.unmount()); host.remove()
})
