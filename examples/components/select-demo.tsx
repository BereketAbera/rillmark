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
