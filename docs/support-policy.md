# Support and change policy

Status: development policy for the unpublished `0.3.0-dev.0` checkout. The public npm release remains 0.2.0. Read `IMPLEMENTATION.md` for current evidence; this policy does not upgrade unverified platforms to supported ones.

## Compatibility matrix

| Surface | Current contract / evidence |
|---|---|
| React | React and React DOM 19; matching peer versions required. No React 18 claim. |
| TypeScript | Core/consumer compilation on TypeScript 6; Workbench strict compilation on TypeScript 7. |
| Build/runtime | Node 24 tooling. Vite consumers verified; component library ships normal ESM and declarations. |
| Styling | Precompiled CSS or Tailwind CSS 4 integration, tested independently. Three presets × light/dark/system appearance. |
| Browser | Full headless Chromium documentation suite plus in-app review. Focused Chromium/Firefox/WebKit release and dashboard flows are verified; real Safari/iOS and screen readers remain unverified. |
| Server rendering | Node ESM/SSR plus a fresh packed Next.js 16.5 production build. Server/client boundaries, hydration, forms, portals and the dashboard/table/shell are verified. |
| Forms | Native form semantics where applicable; controlled/uncontrolled state and imperative refs follow documented component contracts. The generated 55-module matrix is in [component contracts](component-contracts.md). |
| Accessibility | Automated WCAG scans, keyboard/focus checks and reduced-motion coverage. No blanket conformance certification. Application composition still requires review. |
| Localization | DirectionProvider, logical spacing, local/portalled RTL, keyboard direction and configurable DataTable/AppShell labels have focused coverage. Full RTL/locale coverage is not claimed; TagInput, FileDropzone, Stepper and the editable dashboard retain English copy. |
| Workbench deployment | Single owner, one app process, PostgreSQL plus a persistent local Workflow volume, hosted models, separate Docker Compose project. No public multi-tenant or multi-replica support. |
| Visual comparisons | Six palettes plus mobile/RTL controls and dashboard, compared in a fixed Linux Chromium/Node 24 image. Review process: [visual verification](visual-verification.md). |

## API maturity

The original 48 modules retain their 0.2 imports and styling contracts. This development version fixes observed edge cases without intentionally removing an existing export or changing ordinary controlled-state behavior.

DataTable, AppShell, DirectionProvider and the project dashboard are additive 0.3 preview APIs. The dashboard is free under MIT, with caller-owned persistence/authorization. DataTable supports bounded client/server tables; no spreadsheet grid or virtualization support is claimed.

Conversation/Message, ChatComposer, ToolCall and SourceCitation are experimental during the 0.3 development period. They are UI-only: applications own authentication, safe content rendering, persistence and model/tool execution. The Workbench draft schemas and HTTP endpoints are application internals, not a separately versioned public platform API.

## Changes and release gates

- Record user-visible behavior and migration steps in `CHANGELOG.md`. Identify removed/renamed props, state semantics, token changes and styling effects explicitly.
- Prefer additive changes. Deprecate a stable export before removing it in a breaking release; do not silently repurpose a prop or token. Preview APIs may change before a stable release, with changes recorded.
- Keep canonical source, compiling examples, generated API/source docs and both CSS distributions synchronized. Test the actual tarball in fresh consumers before publication.
- Never label a version production-ready solely because its build passes. Record browser/device limits, provider evaluation, deployment and recovery evidence alongside the release.
- Retain immutable retrieval passages for historical citations. Change the embedding identity and reindex when changing embedding models; do not mix vector spaces.
- Use additive, backward-compatible migrations for routine image rollback. Destructive migrations require an explicit maintenance/migration plan and a tested paired database/Workflow backup.

The next stable release should close the P0 gates and explicitly disposition each P1 item in `docs/production-readiness-plan.md`. Unverified features stay visibly limited or experimental.
