"use client"
import * as React from 'react'
import { Direction } from 'radix-ui'

/** Supplies direction to portalled Radix controls. Set the same dir on html or the local DOM container. */
export function DirectionProvider(props: React.ComponentProps<typeof Direction.Provider>) {
  return <Direction.Provider {...props} />
}
