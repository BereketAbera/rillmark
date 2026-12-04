# Select

A focused list of choices.

Compose Select, SelectTrigger, SelectValue, SelectContent and SelectItem, or use NativeSelect with native option children for browser-native menus and form behavior. NativeSelect reserves space for an inset decorative caret; className/ref target the select and wrapperClassName controls its layout. Radix supplies typeahead and keyboard selection. Item values must be nonempty.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/select`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
"use client"
import { useState } from "react"
import { Field } from "rillmark/field"
import { NativeSelect, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "rillmark/select"

export default function ComponentDemo() {
  const [region, setRegion] = useState("east")
  return <Field label="Research region" description="Your project’s primary field location." className="w-full max-w-sm">
    <Select value={region} onValueChange={setRegion}>
      <SelectTrigger><SelectValue placeholder="Choose a region" /></SelectTrigger>
      <SelectContent><SelectItem value="east">Eastern coast</SelectItem><SelectItem value="north">Northern highlands</SelectItem><SelectItem value="central">Central watershed</SelectItem><SelectItem value="south" disabled>Southern reserve · full</SelectItem></SelectContent>
    </Select>
  </Field>
}

export function NativeSelectExample() {
  return <Field label="Page size" className="w-full max-w-sm">
    <NativeSelect name="pageSize" defaultValue="20">
      <option value="10">10 rows</option><option value="20">20 rows</option><option value="50">50 rows</option>
    </NativeSelect>
  </Field>
}

```

## API

Exports (generated from TypeScript): `Select`, `SelectGroup`, `SelectValue`, `NativeSelect`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectLabel`, `SelectSeparator`. Native element and underlying Radix props are forwarded.

Locally declared props (generated):

| Component.prop | Type | Requirement/default | Description |
|---|---|---|---|
| Select.value | `string` | Optional |  |
| Select.defaultValue | `string` | Optional |  |
| Select.onValueChange | `((value: string) => void)` | Optional |  |
| NativeSelect.wrapperClassName | `string` | Optional | Layout classes for the wrapper; className and ref target the native select. |
| SelectTrigger.asChild | `boolean` | Optional |  |
| SelectContent.asChild | `boolean` | Optional |  |
| SelectItem.asChild | `boolean` | Optional |  |
| SelectLabel.asChild | `boolean` | Optional |  |
| SelectSeparator.asChild | `boolean` | Optional |  |
| SelectGroup.asChild | `boolean` | Optional |  |
| SelectValue.asChild | `boolean` | Optional |  |

[Readable source](../../source/select.tsx)
