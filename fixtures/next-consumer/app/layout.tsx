import 'rillmark/styles.css'
import type { ReactNode } from 'react'
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en" data-rillmark-preset="fieldnotes"><body>{children}</body></html>
}
