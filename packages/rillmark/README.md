# Rillmark

55 expressive React component modules with three coordinated visual presets and accessible interaction. React 19 is required. The package and documentation use the same canonical Rillmark implementation.

[Documentation and live examples](https://rillmark.vercel.app)

This development checkout is `0.3.0-dev.0` and has not been published. The four AI modules are experimental; the existing exports remain compatible with 0.2.0.

## Install

```sh
npm install rillmark
```

Import the precompiled CSS once in your application's entry point. It includes every preset, light/dark/system appearance, base styles and component utilities, so Tailwind is not required for this path.

```tsx
import 'rillmark/styles.css'
import { Button } from 'rillmark/button'
import { Card, CardContent, CardHeader, CardTitle } from 'rillmark/card'

export function Welcome() {
  return (
    <Card>
      <CardHeader><CardTitle as="h2">A place for good work</CardTitle></CardHeader>
      <CardContent><Button onClick={() => window.alert('Welcome to the team.')}>Get started</Button></CardContent>
    </Card>
  )
}
```

Root imports such as `import { Button, Field, Input } from 'rillmark'` also work. Component subpaths keep imports explicit. JavaScript modules and TypeScript declarations are included; no aliases or build-time source transforms are needed in your app.

Use your own CSS classes for application layout on this path. To use additional Tailwind utilities in `className`, choose the Tailwind integration below.

## Existing Tailwind CSS 4 applications

Use this **instead of** the precompiled `styles.css` import:

```css
@import "tailwindcss";
@import "rillmark/tailwind.css";
```

This adds the semantic theme and explicitly registers the package's component modules for class detection. Tailwind normally ignores `node_modules`; the package handles that source registration for you. Your app can now use utilities such as `bg-background`, `text-primary` and `border-border`, and custom `className` values participate in the same Tailwind build.

## Themes and customization

Set two attributes on `html`:

```html
<html data-rillmark-preset="studio" data-rillmark-mode="system">
```

Choose `fieldnotes` (warm/editorial, the default), `studio` (precise/blue) or `play` (soft/violet). Independently choose `light`, `dark` or `system`. Colors, corners, fonts, shadows and motion follow; no provider or additional package is required. Portalled overlays inherit from the document root. Existing `.dark` usage is still supported; an explicit mode takes precedence. See [themes](https://rillmark.vercel.app/docs/themes.md) for CSS overrides. The `rillmark/tokens.json` export contains the canonical tokens; `rillmark/theme.css` exports the uncompiled Tailwind theme, base styles and motion rules.

Keep visible labels on forms and icon actions. `Field` connects labels, descriptions and errors to Rillmark controls. Overlays use Radix focus management and need their title/description parts. Reduced motion is supported by default.

The package uses system font fallbacks. Load DM Sans separately if you want the documentation site's exact typography.

## Editable source

Use versioned npm imports by default. The package includes the original TypeScript in `node_modules/rillmark/src/`, and the documentation exposes the same readable source. To own an implementation, copy the needed `src/ui` files together with their referenced sibling components and `src/lib/rillmark-utils.ts`, preserving those relative paths. Keep the stylesheet import and runtime dependencies from the package manifest. Components and tokens have one canonical source in Rillmark.

## Agent skill

The package includes a consuming skill for Codex and Claude Code. After npm installation, run this from your application directory:

```sh
npx skills add ./node_modules/rillmark --skill rillmark -a codex -a claude-code --copy -y
```

This installs project-scoped copies through the standard Agent Skills installer. The skill starts with the focused documentation at [llms.txt](https://rillmark.vercel.app/llms.txt).

## AI interface components

`rillmark/conversation` exports `Conversation` and `Message`; `rillmark/chat-composer`, `rillmark/tool-call` and `rillmark/source-citation` provide a keyboard-aware composer, tool activity disclosure and versioned source links. They have no model SDK or backend dependency. Applications own message persistence, authorization, content sanitization, tool execution and retrieval. Use the compiling examples and generated API pages from this checkout until this version is released.

## Advanced tables, shells and free blocks (0.3 preview)

Import `DataTable` and `createDataTableState` from `rillmark/data-table`, `AppShell` and `AppShellNavItem` from `rillmark/app-shell`, or `ProjectDashboard` from `rillmark/blocks/project-dashboard`. Blocks use the same MIT license, CSS and tokens. The dashboard supports editable project records, bulk archive/undo, restore and CSV export; applications own persistence and authorization.

DataTable uses TanStack Table 9 internally. Supply stable row and column IDs. Client mode transforms the complete dataset; controlled server mode delegates sorting, filtering and pagination together and requires the filtered total row count. Selection IDs can span remote pages. The block is available only through its dedicated subpath; primitive imports do not import the dashboard.

Use `DirectionProvider` with the matching DOM `dir` for RTL Radix interactions. Set `contentAs="div"` on an embedded AppShell or dashboard to avoid nesting main landmarks. The full contract matrix and compiling integration guides live in this repository's docs.
