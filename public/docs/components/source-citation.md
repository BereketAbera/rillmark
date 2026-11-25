# SourceCitation

Evidence that is one click away.

Pass a validated source href, descriptive source name and optional version. The application must enforce source access and keep cited passages available.

## Install

First follow [setup](../getting-started.md). Install the package once:

```sh
npm install rillmark
```

Import components from `rillmark/source-citation`. Load `rillmark/styles.css` once, or use the Tailwind CSS 4 integration in setup. React 19 is supplied by your application.

## Working example

```tsx
import { SourceCitation } from 'rillmark/source-citation'
export default function SourceCitationDemo() { return <SourceCitation href="/docs/components/field.md" source="Field guidance" version="0.2.0" /> }

```

## API

Exports (generated from TypeScript): `SourceCitation`. Native element and underlying Radix props are forwarded.

Locally declared props (generated):

| Component.prop | Type | Requirement/default | Description |
|---|---|---|---|
| SourceCitation.source | `string` | Required |  |
| SourceCitation.version | `string` | Optional |  |

[Readable source](../../source/source-citation.tsx)
