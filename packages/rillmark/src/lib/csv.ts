/** Quote every field and neutralize spreadsheet formulas, including leading whitespace. */
export function encodeCsv(rows: readonly (readonly unknown[])[]): string {
  return rows.map(row => row.map(value => {
    const text = String(value ?? '')
    // Control bytes before a formula are significant to spreadsheet importers.
    // eslint-disable-next-line no-control-regex
    const safe = /^[\s\u0000-\u001f]*[=+@-]/u.test(text) || /^[\t\r\n]/u.test(text) ? `'${text}` : text
    return `"${safe.replaceAll('"', '""')}"`
  }).join(',')).join('\r\n')
}
