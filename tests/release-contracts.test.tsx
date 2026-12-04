import { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Card, CardTitle, CardContent } from 'rillmark/card'
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from 'rillmark/table'
import { Badge } from 'rillmark/badge'
import { Pagination } from 'rillmark/pagination'
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from 'rillmark/dialog'

it('accepts typed React 19 refs and forwards them to native structural elements',()=>{
  const card=createRef<HTMLDivElement>(),heading=createRef<HTMLHeadingElement>(),content=createRef<HTMLDivElement>(),table=createRef<HTMLTableElement>(),cell=createRef<HTMLTableCellElement>(),badge=createRef<HTMLSpanElement>()
  render(<Card ref={card}><CardTitle ref={heading}>Summary</CardTitle><CardContent ref={content}><Badge ref={badge}>Active</Badge><Table ref={table} aria-label="Projects"><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell ref={cell}>Estuary</TableCell></TableRow></TableBody></Table></CardContent></Card>)
  expect([card.current?.tagName,heading.current?.tagName,content.current?.tagName,table.current?.tagName,cell.current?.tagName,badge.current?.tagName]).toEqual(['DIV','H3','DIV','TABLE','TD','SPAN'])
})
it('allows translated pagination and overlay labels without changing behavior',()=>{
  const change=vi.fn()
  render(<><Pagination page={2} pageCount={3} onPageChange={change} labels={{previous:'السابق',next:'التالي',page:(current,total)=>`${current} / ${total}`}}/><Dialog><DialogTrigger>Open</DialogTrigger><DialogContent closeLabel="إغلاق"><DialogTitle>Review</DialogTitle><DialogDescription>Review settings.</DialogDescription></DialogContent></Dialog></>)
  fireEvent.click(screen.getByRole('button',{name:'التالي'}));expect(change).toHaveBeenCalledWith(3)
  fireEvent.click(screen.getByRole('button',{name:'Open'}));expect(screen.getByRole('button',{name:'إغلاق'})).toBeInTheDocument()
})
